# MediCare360 – Your Personal AI Health Companion

<p align="center">
  <strong>A Personalized Healthcare Management Web Application</strong>
</p>

MediCare360 is a web-based personal healthcare management application designed to help users organize their health information and monitor everyday wellness activities through a single platform.

The application brings together personal health profiles, vital sign monitoring, medication management, nutrition exploration, sleep tracking and daily water intake monitoring. It aims to make personal healthcare information easier to maintain, understand and review.

## Features

### 1. User Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Individual user accounts and protected records.

### 2. Personal Health Profile
- Maintain personal health information.
- Record age, height, weight and gender.
- Store existing health conditions and allergies.
- Use profile information to support personalized wellness insights.

### 3. Vital Sign Monitoring
- Record health readings such as blood glucose and blood pressure.
- Maintain saved readings.
- Review reading history and trends.
- View visual health summaries and educational indicators.

### 4. Medication Manager
- Add medicines and dosages.
- Maintain medication schedules.
- Organize medication information in one place.

### 5. Nutrition Explorer
- Explore foods and nutritional information.
- Use Indian food and nutrient reference datasets.
- Display educational food suggestions based on available profile information.

### 6. Sleep Tracker
- Maintain sleep records.
- Review sleep duration.
- Compare recorded sleep with general sleep recommendations.

### 7. Water Intake Tracker
- Record daily water consumption.
- Set a daily water intake goal.
- Monitor daily progress.

### 8. Personalized Dashboard
- Access healthcare modules from one interface.
- Review personal health information.
- View available health summaries and insights.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Programming Language | JavaScript |
| Backend | Python |
| Backend Framework | FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Data Processing | Pandas, NumPy |
| Data Visualization | Application chart library |
| Styling | CSS |

## Project Structure

```text
MediCare360/
│
├── backend/
│   ├── routers/
│   ├── datasets/
│   ├── database.py
│   ├── dataset_service.py
│   └── ...
│
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── ...
│
├── uploads/
│   └── Application screenshots
│
├── requirements.txt
├── README.md
└── .gitignore
```

*The structure above is a simplified overview. Actual files may vary as the project develops.*

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Python 3.10 or later
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/MediCare360.git
cd MediCare360
```

### 2. Set Up the Backend

Open a terminal:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r ..\requirements.txt
```

If the project uses a local environment file, create it from the supplied example and configure the required settings. Never commit secret keys or passwords.

Start the backend:

```powershell
python -m uvicorn routers.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Set Up the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local frontend URL printed in the terminal. In the standard Vite development setup, it is:

```text
http://localhost:5173
```

## Healthcare Datasets

MediCare360 uses healthcare-related datasets as reference material for educational nutrition and wellness features.

| Dataset | Application |
|---|---|
| Diabetes Health Indicators | Diabetes-related health indicator reference |
| Human Vital Signs | Vital sign reference information |
| Katori Indian Food Dataset | Indian food exploration |
| Nutrients Dataset | Nutritional information |
| Sleep Health and Lifestyle Dataset | Sleep and lifestyle reference information |

The datasets support reference-based features. They are not intended to diagnose medical conditions or replace professional medical advice.

## Application Screenshots

Add screenshots of your running application in the `uploads/` directory and update the image paths below.

### Login and Registration

![Login Page](uploads/02-login.png)

![Registration Page](uploads/01-registration.png)

### Dashboard

![Dashboard](uploads/03-dashboard.png)

### Personal Health Profile

![Personal Health Profile](uploads/04-profile.png)

### Vital Sign Monitoring

![Vital Sign Monitoring](uploads/05-vital-monitoring.png)

### Medication Manager

![Medication Manager](uploads/07-medication-manager.png)

### Nutrition Explorer

![Nutrition Explorer](uploads/08-nutrition-explorer.png)

### Sleep Tracker

![Sleep Tracker](uploads/09-sleep-tracker.png)

### Water Intake Tracker

![Water Intake Tracker](uploads/10-water-tracker.png)

## Future Enhancements

- Integration with wearable health devices.
- Automated medication and appointment reminders.
- Downloadable personal health reports.
- Verified doctor and dietitian directory.
- Enhanced AI-powered wellness assistance.
- Advanced health trend analysis.
- Mobile application support.

## Project Objectives

The primary objective of MediCare360 is to provide a centralized platform for personal healthcare management. It demonstrates the integration of frontend development, backend APIs, database management, authentication and healthcare-related data analysis in a practical application.

## Disclaimer

MediCare360 is an academic project intended for personal health tracking and educational wellness awareness. It does not provide medical diagnosis, prescribe medicines or replace consultation with qualified healthcare professionals. Users should consult healthcare professionals for medical decisions.

## Authors

**Ishita Saxena**  
**Aryan Jain**

B.Tech – Computer Science and Engineering (Data Science)  
Institute of Technology and Management, Gwalior

---

**MediCare360 – Manage Your Health, One Step at a Time.**