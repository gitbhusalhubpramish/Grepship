from flask import Blueprint, jsonify, request, session, make_response
from extensions import socketio, mongo
from utils.auth import auth_user_by_session

usr_bp = Blueprint("user', __name__, url_prefix="/api/user")

@usr_bp.route("/<username>")
def getdata(username):
	session = request.cookies.get("session_id")
	current_user = auth_user_by_session(session)

