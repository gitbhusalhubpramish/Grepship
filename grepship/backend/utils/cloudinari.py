import cloudinary
import cloudinary.uploader
import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parent.parent.parent/".env")
cloudinary.config(cloudinary_url=os.getenv("CLOUDINARY_URL"), secure=True)

def upload_pp(file, username):
	res = cloudinary.uploader.upload(file, folder="grepship/profile_pic", public_id=username, overwrite=True, resource_type="image", format="webp")
	return {"url": res["secure_url"],"public_id": res["public_id"]}
