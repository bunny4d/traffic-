from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import random
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
SECRET_KEY = os.environ.get('SECRET_KEY', 'traffic-sim-secret-key-2025')
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    username: str
    token: str

class TrafficIntersection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    lat: float
    lng: float
    traffic_flow: int  # vehicles per minute
    congestion_level: str  # low, medium, high, critical
    avg_speed: float  # km/h
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SignalControl(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    intersection_id: str
    intersection_name: str
    current_phase: str  # north-south, east-west
    time_remaining: int  # seconds
    ai_optimized: bool
    efficiency_score: float  # 0-100
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ParkingZone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    total_spots: int
    occupied_spots: int
    lat: float
    lng: float
    pricing: float  # per hour
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CrowdZone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    location: str
    density: str  # low, medium, high, very_high
    people_count: int
    lat: float
    lng: float
    alert_level: str  # normal, warning, critical
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EmergencyRoute(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vehicle_type: str  # ambulance, fire_truck, police
    origin: str
    destination: str
    status: str  # active, completed
    eta_minutes: int
    cleared_intersections: List[str]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WeatherData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    location: str
    temperature: float
    condition: str  # sunny, cloudy, rainy, foggy
    humidity: int
    wind_speed: float
    visibility: float  # km
    impact_on_traffic: str  # none, minor, moderate, severe
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DashboardStats(BaseModel):
    total_intersections: int
    active_signals: int
    total_parking_spots: int
    available_parking: int
    active_emergencies: int
    crowd_alerts: int
    avg_traffic_speed: float
    system_efficiency: float

# Auth functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Data simulation helpers
def generate_traffic_data():
    intersections = [
        {"name": "Main & 1st Ave", "lat": 40.7580, "lng": -73.9855},
        {"name": "Broadway & 5th", "lat": 40.7614, "lng": -73.9776},
        {"name": "Park Ave & 42nd", "lat": 40.7527, "lng": -73.9772},
        {"name": "Central Plaza", "lat": 40.7589, "lng": -73.9851},
        {"name": "West End & 8th", "lat": 40.7645, "lng": -73.9912},
        {"name": "East Side & 3rd", "lat": 40.7598, "lng": -73.9702}
    ]
    
    result = []
    for inter in intersections:
        flow = random.randint(15, 85)
        if flow < 30:
            congestion = "low"
            speed = random.uniform(45, 60)
        elif flow < 50:
            congestion = "medium"
            speed = random.uniform(30, 45)
        elif flow < 70:
            congestion = "high"
            speed = random.uniform(15, 30)
        else:
            congestion = "critical"
            speed = random.uniform(5, 15)
        
        result.append(TrafficIntersection(
            name=inter["name"],
            lat=inter["lat"],
            lng=inter["lng"],
            traffic_flow=flow,
            congestion_level=congestion,
            avg_speed=round(speed, 1)
        ))
    return result

def generate_signal_data(traffic_data):
    signals = []
    for traffic in traffic_data:
        phase = random.choice(["north-south", "east-west"])
        time_left = random.randint(15, 60)
        efficiency = random.uniform(75, 98)
        
        signals.append(SignalControl(
            intersection_id=traffic.id,
            intersection_name=traffic.name,
            current_phase=phase,
            time_remaining=time_left,
            ai_optimized=True,
            efficiency_score=round(efficiency, 1)
        ))
    return signals

def generate_parking_data():
    zones = [
        {"name": "Downtown Garage A", "lat": 40.7580, "lng": -73.9855, "total": 250},
        {"name": "Central Park West", "lat": 40.7614, "lng": -73.9776, "total": 180},
        {"name": "East Side Plaza", "lat": 40.7527, "lng": -73.9772, "total": 320},
        {"name": "Shopping District", "lat": 40.7589, "lng": -73.9851, "total": 150},
        {"name": "Business Hub", "lat": 40.7645, "lng": -73.9912, "total": 200}
    ]
    
    result = []
    for zone in zones:
        occupied = random.randint(int(zone["total"] * 0.3), int(zone["total"] * 0.95))
        result.append(ParkingZone(
            name=zone["name"],
            total_spots=zone["total"],
            occupied_spots=occupied,
            lat=zone["lat"],
            lng=zone["lng"],
            pricing=round(random.uniform(2.5, 8.0), 2)
        ))
    return result

def generate_crowd_data():
    locations = [
        {"name": "City Square", "lat": 40.7580, "lng": -73.9855},
        {"name": "Shopping Mall", "lat": 40.7614, "lng": -73.9776},
        {"name": "Train Station", "lat": 40.7527, "lng": -73.9772},
        {"name": "Convention Center", "lat": 40.7589, "lng": -73.9851},
        {"name": "Stadium Area", "lat": 40.7645, "lng": -73.9912}
    ]
    
    result = []
    for loc in locations:
        count = random.randint(50, 800)
        if count < 200:
            density = "low"
            alert = "normal"
        elif count < 400:
            density = "medium"
            alert = "normal"
        elif count < 600:
            density = "high"
            alert = "warning"
        else:
            density = "very_high"
            alert = "critical"
        
        result.append(CrowdZone(
            location=loc["name"],
            density=density,
            people_count=count,
            lat=loc["lat"],
            lng=loc["lng"],
            alert_level=alert
        ))
    return result

def generate_emergency_routes():
    routes = []
    vehicles = ["ambulance", "fire_truck", "police"]
    
    if random.random() > 0.6:  # 40% chance of active emergency
        vehicle = random.choice(vehicles)
        routes.append(EmergencyRoute(
            vehicle_type=vehicle,
            origin="Emergency Station Alpha",
            destination="Incident Location",
            status="active",
            eta_minutes=random.randint(3, 15),
            cleared_intersections=["Main & 1st", "Broadway & 5th"]
        ))
    
    return routes

def generate_weather_data():
    conditions = ["sunny", "cloudy", "rainy", "foggy"]
    condition = random.choice(conditions)
    
    if condition == "sunny":
        temp = random.uniform(20, 30)
        humidity = random.randint(40, 60)
        visibility = random.uniform(10, 15)
        impact = "none"
    elif condition == "cloudy":
        temp = random.uniform(15, 25)
        humidity = random.randint(50, 70)
        visibility = random.uniform(8, 12)
        impact = "minor"
    elif condition == "rainy":
        temp = random.uniform(12, 20)
        humidity = random.randint(70, 90)
        visibility = random.uniform(3, 8)
        impact = "moderate"
    else:  # foggy
        temp = random.uniform(10, 18)
        humidity = random.randint(80, 95)
        visibility = random.uniform(0.5, 3)
        impact = "severe"
    
    return WeatherData(
        location="City Center",
        temperature=round(temp, 1),
        condition=condition,
        humidity=humidity,
        wind_speed=round(random.uniform(5, 25), 1),
        visibility=round(visibility, 1),
        impact_on_traffic=impact
    )

# Routes
@api_router.post("/auth/login", response_model=UserResponse)
async def login(user: UserLogin):
    # Hardcoded user for demo
    if user.username == "chaitanya" and user.password == "RAJA REDDY":
        token = create_access_token({"sub": user.username})
        return UserResponse(username=user.username, token=token)
    raise HTTPException(status_code=401, detail="Invalid credentials")

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(username: str = Depends(get_current_user)):
    traffic_data = generate_traffic_data()
    parking_data = generate_parking_data()
    emergency_data = generate_emergency_routes()
    crowd_data = generate_crowd_data()
    
    total_parking = sum(p.total_spots for p in parking_data)
    occupied_parking = sum(p.occupied_spots for p in parking_data)
    
    return DashboardStats(
        total_intersections=len(traffic_data),
        active_signals=len(traffic_data),
        total_parking_spots=total_parking,
        available_parking=total_parking - occupied_parking,
        active_emergencies=len(emergency_data),
        crowd_alerts=len([c for c in crowd_data if c.alert_level in ["warning", "critical"]]),
        avg_traffic_speed=round(sum(t.avg_speed for t in traffic_data) / len(traffic_data), 1),
        system_efficiency=round(random.uniform(82, 96), 1)
    )

@api_router.get("/traffic/live", response_model=List[TrafficIntersection])
async def get_live_traffic(username: str = Depends(get_current_user)):
    return generate_traffic_data()

@api_router.get("/signals/status", response_model=List[SignalControl])
async def get_signal_status(username: str = Depends(get_current_user)):
    traffic_data = generate_traffic_data()
    return generate_signal_data(traffic_data)

@api_router.get("/parking/zones", response_model=List[ParkingZone])
async def get_parking_zones(username: str = Depends(get_current_user)):
    return generate_parking_data()

@api_router.get("/crowd/zones", response_model=List[CrowdZone])
async def get_crowd_zones(username: str = Depends(get_current_user)):
    return generate_crowd_data()

@api_router.get("/emergency/routes", response_model=List[EmergencyRoute])
async def get_emergency_routes(username: str = Depends(get_current_user)):
    return generate_emergency_routes()

@api_router.get("/weather/current", response_model=WeatherData)
async def get_weather(username: str = Depends(get_current_user)):
    return generate_weather_data()

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()