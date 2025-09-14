# Study Group Matcher 📚

A web application that helps high school students find compatible study partners based on subjects, schedules, and learning styles.

## Features

- **Smart Matching Algorithm**: Matches students based on:
  - Common subjects
  - Grade level
  - Available study times
  - Learning style preferences

- **User Registration**: Create profiles with academic info and preferences
- **Study Group Creation**: Form groups with matched partners
- **Simple Interface**: Clean, modern design that's easy to use

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Python Flask
- **Database**: In-memory (for hackathon - upgrade to SQLite/PostgreSQL for production)

## Setup Instructions

### 1. Install Python Dependencies

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Start the Backend Server

```bash
cd backend
python app.py
```

The server will run on `http://localhost:5000`

### 3. Open the Frontend

Open `frontend/index.html` in your web browser

Or use a simple HTTP server:
```bash
cd frontend
python3 -m http.server 8000
```
Then visit `http://localhost:8000`

## How to Use

1. **Register**: Create your profile with subjects, grade, and availability
2. **Find Matches**: Select a subject and find compatible study partners
3. **Create Groups**: Form study groups with your matches
4. **View Groups**: See all active study groups

## Project Structure

```
study-matcher/
├── backend/
│   ├── app.py           # Flask server & API endpoints
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── index.html       # Main HTML page
│   ├── css/
│   │   └── style.css    # Styling
│   └── js/
│       └── app.js       # JavaScript logic
└── README.md
```

## API Endpoints

- `POST /api/register` - Register new user
- `GET /api/users` - Get all users
- `POST /api/match` - Find study matches
- `POST /api/create-group` - Create study group
- `GET /api/groups` - Get all study groups

## Matching Algorithm

The algorithm scores potential matches based on:
- **Subject match**: 40 points
- **Same grade**: 30 points
- **Grade ±1**: 20 points
- **Schedule overlap**: 10 points per matching time slot
- **Learning style match**: 20 points

Total possible score: 100 points

## Future Improvements

- Add database persistence (SQLite/PostgreSQL)
- User authentication & sessions
- Real-time chat between group members
- Email/SMS notifications
- Calendar integration
- Study resource sharing
- Performance tracking

## Team

Built by high school students for high school students! 🎓

## License

MIT