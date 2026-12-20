from pydantic import Field

from mediadevice.schemas import BaseSchema


# У обзора свой id.
# device_id отвечает на вопрос: "О каком устройстве идёт речь?"
# Два разных обзора могут указывать на одно устройство.
class Review(BaseSchema):
    id: int = Field(ge=1)
    device_id: int = Field(ge=1)
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)
