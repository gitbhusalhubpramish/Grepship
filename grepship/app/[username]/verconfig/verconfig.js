"use client"
import {useState} from "react"
export default function Verconfig({username}){
	const [otp, setotp] = useState(null)
	return (<div className="pt-50 p-50 bg-[#fff8e7] min-h-screen h-auto w-full flex overflow-auto">
		<div className="bg-[#ffffff] w-full rounded-4xl border border-[#e4dfc9] flex justify-center items-center">
			<form className="flex flex-col w-full h-full">
				<label htmlFor="pin" className="w-full">Enter your OTP</label>
				<input type="number" className="w-50 h-7"/>
			</form>
		</div>
	</div>)
}
