import 'dotenv/config';
const packet={cowId:'COW001',deviceId:'BELT001',temperature:38.5,temperatureType:'skin',heartRate:68,motionX:.25,motionY:.12,motionZ:9.81,activity:'Active',latitude:19.8912,longitude:74.4785,gpsValid:true,battery:85,isDemo:true};
const response=await fetch(`http://127.0.0.1:${process.env.PORT||5000}/api/sensor-data`,{method:'POST',headers:{'Content-Type':'application/json','x-device-key':process.env.DEVICE_API_KEY||''},body:JSON.stringify(packet)});console.log(response.status,await response.text());if(!response.ok)process.exitCode=1;
