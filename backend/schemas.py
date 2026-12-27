from pydantic import BaseModel, EmailStr, Field, field_validator


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Name cannot be empty.")

        if not value.replace(" ", "").isalpha():
            raise ValueError("Name must contain only letters and spaces.")

        return value

    
    @field_validator("password")
    @classmethod
    def validate_password(cls, value):
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long.")

        if not any(char.isupper() for char in value):
            raise ValueError("Password must contain at least one capital letter.")

        if not any(char.islower() for char in value):
            raise ValueError("Password must contain at least one small letter.")

        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain at least one number.")

        if not any(not char.isalnum() for char in value):
            raise ValueError("Password must contain at least one special symbol.")

        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr




class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value):
        if len(value) < 8:
            raise ValueError(
                "Password must be at least 8 characters long."
            )

        if not any(char.isupper() for char in value):
            raise ValueError(
                "Password must contain at least one capital letter."
            )

        if not any(char.islower() for char in value):
            raise ValueError(
                "Password must contain at least one small letter."
            )

        if not any(char.isdigit() for char in value):
            raise ValueError(
                "Password must contain at least one number."
            )

        if not any(not char.isalnum() for char in value):
            raise ValueError(
                "Password must contain at least one special symbol."
            )

        return value



class DocumentUpdate(BaseModel):
    title: str
    subject: str
    description: str

    @field_validator("title", "subject", "description")
    @classmethod
    def validate_text_fields(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty.")

        if len(value) > 5000:
            raise ValueError("Text cannot exceed 5000 characters.")

        return value

class CommentCreate(BaseModel):
    text: str

    @field_validator("text")
    @classmethod
    def validate_comment(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Comment cannot be empty.")

        if len(value) > 2000:
            raise ValueError("Comment cannot exceed 2000 characters.")

        return value

class RatingCreate(BaseModel):
    rating: int

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, value):
        if value < 1 or value > 5:
            raise ValueError("Rating must be between 1 and 5.")

        return value

class ReportCreate(BaseModel):
    target_type: str = Field(
        pattern="^(document|comment)$"
    )

    target_id: int = Field(gt=0)

    reason: str = Field(
        min_length=3,
        max_length=100
    )

    description: str | None = Field(
        default=None,
        max_length=1000
    )


class ReportStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(reviewed|resolved|rejected)$"
    )
