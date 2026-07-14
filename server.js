require("dotenv").config();

const path = require("path");
const axios = require("axios");
const cors = require("cors");
const express = require("express");

const app = express();
const port = process.env.PORT || 3000;
const GHL_API_KEY = process.env.GHL_API_KEY;
const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID;
const GHL_API_BASE_URL = "https://services.leadconnectorhq.com";

if (!GHL_API_KEY) {
  console.error("Missing GHL_API_KEY");
}

if (!GHL_LOCATION_ID) {
  console.error("Missing GHL_LOCATION_ID");
}

app.use(cors());
app.use(express.json({ limit: "100kb" }));

const ghlClient = axios.create({
  baseURL: GHL_API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    Authorization: `Bearer ${GHL_API_KEY}`,
    "Content-Type": "application/json",
    Version: "2021-07-28",
  },
});

const logGhlError = (error) => {
  console.error("GoHighLevel API error:", {
    message: error.message,
    status: error.response?.status,
    statusText: error.response?.statusText,
    data: error.response?.data,
    url: error.config?.url
      ? `${GHL_API_BASE_URL}${error.config.url}`
      : error.response?.config?.url,
  });
};

const ghlPost = async (endpoint, payload) => {
  console.log("GoHighLevel request:", {
    apiKeyLoaded: Boolean(GHL_API_KEY),
    locationId: GHL_LOCATION_ID,
    endpoint: `${GHL_API_BASE_URL}${endpoint}`,
  });

  const response = await ghlClient.post(endpoint, payload);

  console.log("GoHighLevel response:", {
    status: response.status,
    data: JSON.stringify(response.data),
  });

  return response;
};

app.post("/api/booking", async (req, res) => {
  if (!GHL_API_KEY || !GHL_LOCATION_ID) {
    return res.status(500).json({
      success: false,
      message: "Booking service is not configured.",
    });
  }

  const { name, email, phone, service, notes = "" } = req.body || {};
  const requiredFields = { name, email, phone, service };
  const hasInvalidField = Object.values(requiredFields).some(
    (value) => typeof value !== "string" || value.trim() === "",
  );

  if (hasInvalidField) {
    return res.status(400).json({
      success: false,
      message: "Please complete all required fields.",
    });
  }

  const booking = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    service: service.trim(),
    notes: typeof notes === "string" ? notes.trim() : "",
  };

  console.log("Booking received:", booking);

  try {
    const contactResponse = await ghlPost("/contacts/upsert", {
      locationId: GHL_LOCATION_ID,
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
    });

    const contactId =
      contactResponse.data?.contact?.id || contactResponse.data?.id;

    if (!contactId) {
      const error = new Error(
        "GoHighLevel did not return a contact ID after upsert.",
      );
      error.response = contactResponse;
      throw error;
    }

    const noteBody = [
      `Selected Service: ${booking.service}`,
      `Additional Notes: ${booking.notes || "None provided."}`,
    ].join("\n");

    await ghlPost(
      `/contacts/${encodeURIComponent(contactId)}/notes`,
      { body: noteBody },
    );

    return res.json({
      success: true,
    });
  } catch (error) {
    logGhlError(error);

    return res.status(502).json({
      success: false,
      message: "Unable to submit booking.",
    });
  }
});

app.use(express.static(path.join(__dirname)));

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
