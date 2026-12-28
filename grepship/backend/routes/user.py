from flask import Blueprint, jsonify, request, session, make_response
from extensions import socketio, mongo
from utils.auth import auth_user_by_session
from utils.redis import redis_client
from utils.security import hash_password, verify_password
from utils.email import sendotp
from utils.cloudinari import upload_pp
import secrets
import json
import traceback
from PIL import Image
from io import BytesIO

usr_bp = Blueprint("user", __name__, url_prefix="/api/user")

@usr_bp.route("/<username>")
def getdata(username):
	session = request.cookies.get("session_id")
	user = None
	if session and auth_user_by_session(session)["username"] == username:
		user = mongo.db.users.find_one({"username":username}, {"_id":0, "username":1, "profile_pic":1, "friends":1, "socials":1, "bio":1, "email":1, "tfa":1})
	else:
		user = mongo.db.users.find_one({"username": username}, {"_id":0, "username":1, "profile_pic":1, "friends":1, "socials": 1, "bio": 1})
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

@usr_bp.route("/<username>/saveconfig", methods=["POST"])
def saveconfig(username):
	try:
		print(request.content_type)
		print(request.get_data(as_text=True))
		data = request.get_json(silent=True)
		if not data:
			return jsonify({"success": False, "error": "Invalid JSON"}), 400
		print(data)
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "Unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username!=currentusr["username"]:
			return jsonify({"error":"forbidden"}), 403
		conf = {}
		print(currentusr)
		if redis_client.get(f"config{username}"):
			return jsonify({"error": "wait untill the previous expires"}), 429
		if "mail" in data and data["mail"]!= currentusr["email"]:
			otp= secrets.randbelow(900000)+100000
			redis_client.set(f"config{username}", json.dumps({"otp":otp, "dta": {"email":data["mail"]}}), ex=10*60)
			sendotp(data["mail"], otp)
			return jsonify({"message":"otp sent"}), 200
		otp = secrets.randbelow(900000)+100000
		if not currentusr["email"]:
			return jsonify({"error": "Backup email required"}), 403
		if "tfa" in data and (data["tfa"] != currentusr["tfa"] if "tfa" in currentusr else True):
			conf["tfa"] = data["tfa"]
			print(conf)
		if "pass" in data and not verify_password(data["pass"], currentusr["password_hash"]):
			conf["password_hash"] = hash_password(data["pass"])
			print(conf)
		
		print(conf)
		if conf:
			redis_client.set(f"config{username}", json.dumps({"otp": otp, "dta": conf}), ex=10*60)
		sendotp(currentusr["email"], otp)
		return jsonify({"success": True, "message": "otp sent"}), 200
	except Exception as e:
		traceback.print_exc()
		print(e)
		return jsonify({"error": "something went wrong"}), 500

@usr_bp.route("/<username>/pp", methods=["POST"])
def changepp(username):
	try:
		data = request.files.get("pp")
		if not data:
			return jsonify({"success": False, "error": "Invalid JSON"}), 400
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "Unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username!=currentusr["username"]:
			return jsonify({"error":"forbidden"}), 403
		img = Image.open(data)
		img = img.convert("RGBA")
		img.thumbnail((400,400), Image.Resampling.LANCZOS)
		output = BytesIO()
		img.save(output, format="WEBP", quality=80, method=6)
		output.seek(0)
		res = upload_pp(output, username)
		print(res)
		mongo.db.users.update_one({"username":username}, {"$set":{"profile_pic":res["url"]}})
		return {"success":True, "message":"image uploaded successfully"}, 200
		
	except Exception as e:
		traceback.print_exc()
		print(e)
		return jsonify({"error": "something went wrong"}), 500

@usr_bp.route("/<username>/checkotp", methods=["POST"])
def checkotp(username):
	try:
		data = request.get_json(silent=True)
		if not data:
			return jsonify({"error": "Invalid JSON", "success":False}), 400
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error":"unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if currentusr["username"]!=username:
			return jsonify({"error": "forbidden"}), 403
		conf = redis_client.get(f"config{username}")
		if conf is None:
			return jsonify({"success":False, "error":"OTP expired or not found"}), 410
		conf = json.loads(conf)
		if str(data["otp"]) == str(conf.get("otp")):
			print(conf)
			mongo.db.users.update_one({"username":username}, {"$set": {f"{cnf}":val for cnf,val in conf["dta"].items()}})
			redis_client.delete(f"config{username}")
			return jsonify({"success":True}), 200
		else:
			redis_client.delete(f"config(username)")
			return jsonify({"success":False, "error":"Invalid OTP"}), 409
	except Exception as e:
		traceback.print_exc()
		print(e)
		return jsonify({"error": "something went wrong"}), 500

@usr_bp.route("/<username>/config")
def config(username):
	try:
		session = request.cookies.get("session_id")
		if not session:
			return jsonify({"error": "unauthorized"}), 401
		currentusr = auth_user_by_session(session)
		if username!=currentusr["username"]:
			return jsonify({"error": "forbidden"}), 403
		conf = redis_client.get(f"config{username}")
		if conf is None:
			return jsonify({"config": False}), 200
		else:
			return jsonify({"config": True}), 200
	except Exception as e:
		traceback.print_exc()
		print(e)
		return jsonify({"error": "something went wrong"}), 500
