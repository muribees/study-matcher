from flask import Flask, jsonify, request, make_response
from flask_cors import CORS, cross_origin
from datetime import datetime
import json
import os

app = Flask(__name__)
app.config['CORS_HEADERS'] = 'Content-Type'
CORS(app, origins='*', allow_headers='*', methods=['GET', 'POST', 'OPTIONS', 'PUT', 'DELETE'])

# In-memory database (for hackathon - use real DB in production)
users = []
study_groups = []

@app.route('/')
@cross_origin()
def home():
    return jsonify({
        "message": "Study Group Matcher API",
        "endpoints": {
            "/api/register": "POST - Register new user",
            "/api/users": "GET - Get all users",
            "/api/match": "POST - Find study matches",
            "/api/create-group": "POST - Create study group",
            "/api/groups": "GET - Get all study groups"
        }
    })

@app.route('/api/register', methods=['POST'])
@cross_origin()
def register_user():
    data = request.json
    user = {
        "id": len(users) + 1,
        "name": data.get('name'),
        "email": data.get('email'),
        "grade": data.get('grade'),
        "subjects": data.get('subjects', []),
        "availability": data.get('availability', []),
        "learning_style": data.get('learning_style'),
        "created_at": datetime.now().isoformat()
    }
    users.append(user)
    return jsonify({"success": True, "user": user}), 201

@app.route('/api/users', methods=['GET'])
@cross_origin()
def get_users():
    return jsonify(users)

@app.route('/api/match', methods=['POST'])
@cross_origin()
def find_matches():
    data = request.json
    user_id = data.get('user_id')
    subject = data.get('subject')

    # Find current user
    current_user = next((u for u in users if u['id'] == user_id), None)
    if not current_user:
        return jsonify({"error": "User not found"}), 404

    # Find matches based on subject and availability
    matches = []
    for user in users:
        if user['id'] != user_id:  # Don't match with self
            # Calculate match score
            score = 0

            # Check subject match
            if subject in user.get('subjects', []):
                score += 40

            # Check grade match (prefer same grade or ±1)
            grade_diff = abs(user.get('grade', 0) - current_user.get('grade', 0))
            if grade_diff == 0:
                score += 30
            elif grade_diff == 1:
                score += 20

            # Check availability overlap
            user_avail = set(user.get('availability', []))
            current_avail = set(current_user.get('availability', []))
            overlap = len(user_avail.intersection(current_avail))
            score += overlap * 10

            # Check learning style match
            if user.get('learning_style') == current_user.get('learning_style'):
                score += 20

            if score > 30:  # Minimum threshold
                matches.append({
                    "user": user,
                    "score": score,
                    "match_percentage": min(score, 100)
                })

    # Sort by score
    matches.sort(key=lambda x: x['score'], reverse=True)

    return jsonify({
        "matches": matches[:5],  # Return top 5 matches
        "total_found": len(matches)
    })

@app.route('/api/create-group', methods=['POST'])
@cross_origin()
def create_group():
    data = request.json
    group = {
        "id": len(study_groups) + 1,
        "name": data.get('name'),
        "subject": data.get('subject'),
        "members": data.get('members', []),
        "meeting_time": data.get('meeting_time'),
        "location": data.get('location'),
        "created_at": datetime.now().isoformat()
    }
    study_groups.append(group)
    return jsonify({"success": True, "group": group}), 201

@app.route('/api/groups', methods=['GET'])
@cross_origin()
def get_groups():
    return jsonify(study_groups)

if __name__ == '__main__':
    app.run(debug=True, port=5000)