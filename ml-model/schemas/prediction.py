from pydantic import BaseModel

class Request(BaseModel):
    cowId: str
    asOf: str
    readings: list[dict]
