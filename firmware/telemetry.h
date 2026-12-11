#pragma once
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <math.h>
// ESP32 local-network transport helper; call after WiFi.begin and successful connection.
inline void numberOrNull(JsonDocument& d,const char* key,float value){if(isfinite(value))d[key]=value;else d[key]=nullptr;}
inline bool sendTelemetry(const char* url,const char* key,float temperature,const char* temperatureType,float bpm,float x,float y,float z,bool gpsValid,float lat,float lng,float battery){
 if(WiFi.status()!=WL_CONNECTED)return false;
 JsonDocument d;d["cowId"]="COW001";d["deviceId"]="BELT001";d["temperatureType"]=temperatureType;d["activity"]="Unclassified";d["gpsValid"]=gpsValid;d["isDemo"]=false;
 numberOrNull(d,"temperature",temperature);numberOrNull(d,"heartRate",bpm);numberOrNull(d,"motionX",x);numberOrNull(d,"motionY",y);numberOrNull(d,"motionZ",z);numberOrNull(d,"latitude",gpsValid?lat:NAN);numberOrNull(d,"longitude",gpsValid?lng:NAN);numberOrNull(d,"battery",battery);
 String payload;serializeJson(d,payload);WiFiClient client;HTTPClient http;if(!http.begin(client,url))return false;http.setTimeout(5000);http.addHeader("Content-Type","application/json");http.addHeader("x-device-key",key);int status=http.POST(payload);http.end();return status>=200&&status<300;
}
