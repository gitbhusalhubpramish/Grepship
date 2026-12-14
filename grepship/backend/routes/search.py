from flask import Blueprint, jsonify, request
from extensions import mongo
from utils.auth import auth_user_by_session


ser_bp = Blueprint("search", __name__, url_prefix="/api/search")

@ser_bp.route("/")
def search():
	query = request.args.get("q", "").strip()
	if not query:
		return jsonify({"error": "empty query"}), 400
	users = mongo.db.users.find({"username": {"$regex": query, "$options": "i"}}, {"_id":0, "username":1}).limit(10)
	return jsonify({"users":users})

@ser_bp.route("/search")
def searchlong():
	query = request.args.get("q", "").strip()
	if not query:
		return jsonify({"error": "empty query"}), 400
	users = mongo.db.users.find({"username": {"$regex": query, "$options": "i"}}, {"_id":0, "username":1, "profile_pic":1})

	return jsonify({"users":users})

@ser_bp.route("/addfriend")
def addfriend():
	query = request.args.get("u", "").strip()
	if not query:
		return jsonify({"error": "empty user"}), 400
	#user = mongo.db.users.find_one({"username":query})
	session = request.cookies.get("session_id")
	user = auth_user_by_session(session)
	if not user:
		return jsonify({"error": "user not found"}), 404
	mongo.db.users.update_one({"username": query, "friends.username": {"$ne": user["username"]}}, {"$push": {"friends": {"$each": [{"username": user["username"], "isread":True}], "$position":0}}})

	return jsonify({"message": "success", "success": True}), 200

