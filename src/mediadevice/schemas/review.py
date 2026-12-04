from pydantic import BaseModel, Field


# У обзора свой id.
# device_id отвечает на вопрос: "О каком устройстве идёт речь?"
# Два разных обзора могут указывать на одно устройство.
class Review(BaseModel):
    id: int = Field(ge=1)
    device_id: int = Field(ge=1)
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)

