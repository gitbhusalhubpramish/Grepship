import resend
import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parent.parent.parent/".env")
resend.api_key = os.getenv("RESEND_API_KEY")

def send_email(to, subject, html):
	params = {"from": "Grepship <onboarding@resend.dev>", "to": [to], "subject": subject, "html": html}
	return resend.Emails.send(params)

def sendotp(to, otp):
	html = f"""
		<div>
			<h2>Your OTP code</h2>
			<h3>{otp}</h3>
			<p>This OTP is for your config you saved in grepship this expires in 10 min</p>
		</div>
	"""
	send_email(to, "OTP to save config", html)
