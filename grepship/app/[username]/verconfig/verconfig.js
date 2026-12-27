"use client"
import {useState} from "react"
export default function Verconfig({username}){
	const [otp, setotp] = useState(null)
	return (<div className="pt-50 px-90 pb-20 bg-[#fff8e7] min-h-screen h-auto w-full flex overflow-auto">
		<div className="bg-[#ffffff] w-full rounded-4xl border border-[#e4dfc9] flex justify-center items-center">
			<form className="flex flex-col w-full h-full py-10 px-16 justify-center items-center">
				<label htmlFor="pin" className="text-4xl w-full font-extrabold text-[#26351f] text-center">Enter your OTP</label>
				<input id="pin" className="mt-5 m-2 pl-2 text-lg w-50 h-10 font-semibold font-['Courier_New',monospace] tracking-wide text-center border border-[#b5c49a] text-[#26351f] focus:outline-none bg-[#f4f7ed] rounded-lg"/>
				<input className="bg-green-500 h-10 p-2 w-50 rounded-xl mt-5" value="submit" type="submit"/>
			</form>
		</div>
	</div>)
}
