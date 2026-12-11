
import dotenv from "dotenv";

dotenv.config();

const API_URL = "http://127.0.0.1:5000/api/sensor-data";

const sensorData = {
    cowId: "TEST001",
    deviceId: "TESTBELT001",

    temperature: 36.8,
    temperatureType: "skin",

    heartRate: 85,

    // Accelerometer (m/s²)
    motionX: 2.1,
    motionY: 1.3,
    motionZ: 12.8,

    // Gyroscope (degrees/second)
    gyroX: 45.2,
    gyroY: 32.5,
    gyroZ: 61.7,

    temperatureValid: true,
    heartRateValid: true,
    motionValid: true,

    activity: "Highly Active",

    latitude: 19.8912,
    longitude: 74.4785,
    gpsValid: true,

    battery: 85,

    isDemo: true
};

async function sendData() {
    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "x-device-key": process.env.DEVICE_API_KEY
            },

            body: JSON.stringify(sensorData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(result));
        }

        console.log("Sensor data sent successfully!");
        console.log(result);

    } catch (error) {
        console.error("Error:", error.message);
        console.error("Cause:", error.cause);
        console.error("Full error:", error);
    }
}

sendData();
