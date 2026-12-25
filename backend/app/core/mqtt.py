import json

from fastapi import FastAPI, HTTPException
import asyncio
import aiomqtt


async def mqtt_loop(app: FastAPI):
    while True:
        try:
            async with aiomqtt.Client("mosquitto", 1883) as client:
                app.state.mqtt = client
                await client.subscribe("smartbox/temperature")
                async for msg in client.messages:
                    print(msg.topic, msg.payload.decode(errors="replace"))
                    data = json.loads(msg.payload)
                    await save_measurement(data)
        except aiomqtt.MqttError as e:
            print(f"MQTT-virhe: {e}, yritetään uudelleen 5 s päästä")
        finally:
            app.state.mqtt = None
        await asyncio.sleep(5)


async def save_measurement(data: dict):
    # Tallenna mittaus tietokantaan
    print(f"Tallennetaan mittaus: {data}")