from flask import Blueprint, jsonify, request, session, make_response
from extensions import socketio, mongo
from utils.auth import auth_user_by_session

usr_bp = Blueprint("user", __name__, url_prefix="/api/user")

@usr_bp.route("/<username>")
def getdata(username):
	user = mongo.db.users.find_one({"username":username}, {"_id":0, "username":1, "profile_pic":1, "friends":1})
	if not user:
		return jsonify({"error": "user not found"}), 404
	friends = [friend["username"] for friend in user["friends"]]
	user["friends"] = friends
	return jsonify(user), 200
