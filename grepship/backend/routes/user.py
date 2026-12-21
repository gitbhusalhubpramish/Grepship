from flask import Blueprint, jsonify, request, session, make_response
from extensions import socketio, mongo
from utils.auth import auth_user_by_session
from utils.redis import redis_client
import secrets

usr_bp = Blueprint("user", __name__, url_prefix="/api/user")

@usr_bp.route("/<username>")
def getdata(username):
	user = mongo.db.users.find_one({"username":username}, {"_id":0, "username":1, "profile_pic":1, "friends":1, "socials":1, "bio":1})
	if not user:
		return jsonify({"error": "user not found"}), 404
	friends = [friend["username"] for friend in user["friends"]]
	user["friends"] = friends
	return jsonify(user), 200

@usr_bp.route("/<username>/ssl", methods=["POST", "DELETE"])
def ssl(username):
	try:
		data = request.get_json(silent=True)
		if not data:
			return jsonify({"success": False, "error": "Invalid JSON body"}), 400

		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "Unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username != currentusr["username"]:
			return jsonify({"error":"forbidden"}), 403
		if request.method == "POST":
			mongo.db.users.update_one({"username":username}, {"$set":{f"socials.{data['sslttl']}": data["ssllnk"]}})
		elif request.method == "DELETE":
			mongo.db.users.update_one({"username": username}, {"$unset":{f"socials.{data['sslttl']}": ""}})
		return jsonify({"message":"Success", "success":True}), 200
	except Exception as e:
		print(e)
		return jsonify({"message": "something went wrong"}), 500

@usr_bp.route("/<username>/bio", methods=["POST"])
def bio(username):
	try:
		data = request.get_json(silent=True)
		print(data)
		if not data:
			return jsonify({"success":False, "error": "Invalid JSON body"}), 400
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "Unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username != currentusr["username"]:
			return jsonify({"error":"forbidden"}), 403
		print(data)
		if len(data)>150:
			return jsonify({"success":False, "error": "bio too long"}), 400
		mongo.db.users.update_one({"username": username}, {"$set":{"bio":data["bio"]}})
		return jsonify({"message": "Success", "success":True}), 200
	except Exception as e:
		print(e)
		return jsonify({"message": "something went wrong"}), 500

@usr_bp.route("/<username/saveconfig")
def saveconfig(username):
	try:
		data = request.get_json(silent=True)
		if not data:
			return jsonify({"success": False, "error": "Invalid JSON"}), 400
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "Unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username!=currentusr["username"]:
			return jsonify({"error":"forbidden"}), 403
		conf = {}
		if data.mail && data.mail!= currentusr.email:
			otp= secrets.randbelow(900000)+100000
			redis_client.setex(f"configemail{data.mail}", 10*60*60, otp)
			return jsonify({"message":"otp saved - to send a mail it's not developed yet"})
