from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    age: int | None = Field(default=None, ge=1, le=120)
    height: float | None = Field(default=None, gt=0)
    weight: float | None = Field(default=None, gt=0)
    gender: str = Field(default="", max_length=50)
    conditions: str = Field(default="", max_length=2000)
    allergies: str = Field(default="", max_length=2000)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name cannot be blank")
        return value


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int | None
    name: str
    age: int | None
    height: float | None
    weight: float | None
    gender: str
    conditions: str
    allergies: str


class HealthReadingCreate(BaseModel):
    reading_type: str = Field(min_length=1, max_length=100)
    value: float
    secondary_value: float | None = Field(default=None, ge=0)
    unit: str = Field(default="", max_length=40)
    context: str = Field(default="", max_length=60)
    notes: str = Field(default="", max_length=2000)


class HealthReadingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    reading_type: str
    value: float
    secondary_value: float | None = None
    unit: str = ""
    context: str = ""
    notes: str
    created_at: datetime


class MedicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    dosage: str = Field(min_length=1, max_length=150)
    schedule: str = Field(min_length=1, max_length=150)


class MedicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    dosage: str
    schedule: str


class WaterIntakeUpdate(BaseModel):
    day: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    glasses: int = Field(ge=0, le=40)
    target_glasses: int = Field(ge=1, le=20)


class WaterIntakeResponse(BaseModel):
    day: str
    glasses: int
    target_glasses: int
