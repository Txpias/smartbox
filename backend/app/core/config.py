from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./test.db"
    secret_key: str = "your_secret_key"
    allowed_hosts: list[str] = ["*"]
    host: str = "localhost"
    port: int = 8000
    app_debug: bool = True
    mqtt_host: str = "localhost"
    mqtt_port: int = 1883
    mqtt_topic: str = "smartbox/#"
    mqtt_username: str | None = None
    mqtt_password: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
