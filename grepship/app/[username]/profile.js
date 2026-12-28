"use client"
import {useState, useEffect} from "react"
import {notFound} from "next/navigation"
import {UserPlus,Trash, SquarePen, Camera} from "lucide-react"
import Link from "next/link"
import useRouter from "next/navigation"

export default function ProfilePage({username}){
	
	const [userdta, setuserdta] = useState(null)
	const [user, setuser] = useState(null)
	const [menu, setmenu] = useState(0)
	const [sslttl, setsslttl] = useState("")
	const [ssllnk, setssllnk] = useState("")
	const [editbio, seteditbio] = useState(false)
	const [bio, setbio] = useState("")
	const [editmail, seteditmail] = useState(false)
	//const [editphone, seteditphone] = useState(false)
	//const [edit2fa, setedit2fa] = useState(false)
	//const [editpass, seteditpass] = useState(false)
	const [mail, setmail] = useState("")
	const [tfa, settfa] = useState(false)
	//const [phone, setphone] = useState("")
	const [pass, setpass] = useState("")
	const [conform, setconform] = useState(false)
	const [error, seterror] = useState("")
	const [message, setmessage] = useState("")
	const [pp, setpp] = useState("/default_profile.png")
	const [selectedpp, setselectedpp] = useState(null)

	
	useEffect(()=>{
		const fetchdata = async ()=>{
			const res = await fetch("/api/auth/me")
			const data = await res.json()
			if (!res.ok){
				console.log(res)
				return
			}
			//console.log(data)
			//console.log(res)
			setuser(data.user)
			if (!data.user.email){
				seterror("Backup email required")
			}else{
				//setmail(data.user.email)
			}
			//console.log(user)
		}
		fetchdata()
	},[])
	useEffect(()=>{
		const fetchdata= async ()=>{
			const res = await fetch(`/api/user/${username}`)
			const data = await res.json()
			//console.log(res)
			//console.log(data)
			if (!res.ok){
				console.log(res)
				return
			}
			
			setuserdta(data)
			setpp(data.profile_pic)
			if (data.bio){
				setbio(data.bio)
			}
			if (data.tfa){
				settfa(data.tfa)
			}
			if (data.email){
				setmail(data.email)
			}
		}
		fetchdata()
	},[username])
	useEffect(()=>{
		const fetchdata = async ()=>{
			const formdata = new FormData()
			formdata.append("pp", selectedpp)
			const res = await fetch(`/api/user/${username}/pp`, {method:"POST", body:formdata, credentials:"include"})
			const data = await res.json()
			if (!res.ok){
				alert("Something went wrong")
			}
		}
		if (selectedpp){
			fetchdata()
		}
	},[selectedpp])
	useEffect(()=>{
		const fetchdata = async()=>{
			const res = await fetch(`/api/user/${username}/config`)
			if (res){
				const data = await res.json()
				setconform(data.config)
			}
		}
		if (username===user?.username){
			fetchdata()
		}
	}, [username, user])
	const addfriend = async ()=>{
		const res = await fetch(`/api/search/addfriend?u=${username}`)
		const data = await res.json()
		if (!data.success){
			alert("cannot add friend")
		}
	}
	
	const addmedia =async (e)=>{
		e.preventDefault()
		setuserdta((prv)=>({...prv, socials:{...prv.socials,[sslttl]: ssllnk}}))
		const res = await fetch(`/api/user/${username}/ssl`, {method:"POST", headers:{"Content-Type": "application/json",}, body:JSON.stringify({ssllnk:ssllnk, sslttl:sslttl})})
		if (!res.ok){
			alert("Something Went Wrong")
		}
		setssllnk("")
		setsslttl("")
	}
	const delmedia = async (mda)=>{
		setuserdta((prv)=>{ const updmda = {...prv.socials}; delete updmda[mda]; return {...prv, socials:updmda}})
		const res = await fetch(`/api/user/${username}/ssl`, {method:"DELETE", headers:{"Content-Type": "application/json",}, body:JSON.stringify({sslttl:mda})})
		if (!res.ok){
			alert("Something went wrong")
		}
	}
	const savebio = async (e)=>{
		e.preventDefault()
		setuserdta((prv)=>({...prv, bio:bio}))
		seteditbio(false)
		const res = await fetch(`/api/user/${username}/bio`, {method:"POST", headers: {"Content-Type": "application/json"}, body:JSON.stringify({bio})})
		const data = await res.json()
		if(!res.ok){
			alert(data.error || "something went wrong")
		}
	}
	//console.log(username)
	const saveconfig= async (e)=>{
		e.preventDefault()
		seterror("")
		setmessage("")
		const conf = {}
		if (!(userdta?.email || mail)){
			seterror("Backup account required")
			return
		}
		if (userdta?.email!== mail){
			conf.mail = mail
		}
		if ((mail!==userdta.email) && (tfa!=(userdta?.tfa || false) || pass)){
			seterror("Only mail must be verified first")
			conf.mail = mail
		}else{
			if(pass){
				conf.pass = pass
			}
			if (tfa!=(userdta?.tfa||false)){
				conf.tfa = tfa
			}
		}
		if (!conf){
			seterror("please fill somethingthing")
			return
		}
		const res = await fetch(`/api/user/${username}/saveconfig`, {method:'POST', headers:{'Content-Type': 'application/json',}, body:JSON.stringify(conf)})
		const data = await res.json()
		
		if (data.error){
			seterror(data.error)
		}
		if (data.message){
			setconform(true)
			setmessage(data.message)
		}
	}
	const logout = async () =>{
		const res = await fetch("/api/auth/logout")
	}
	const handelpp = (e)=>{
		const file = e.target.files[0]
		console.log(file)
		if (file){
			setselectedpp(file)
			setpp(URL.createObjectURL(file))
		}
	}
	return (
		<div className="pt-50 p-20 bg-[#FFF8E7] min-h-screen h-auto w-full flex overflow-auto gap-5">
			{user?.username === username && (
				<div className="w-1/3 h-full bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl flex flex-col gap-3 min-h-full h-auto p-5">
					<div onClick={()=>setmenu(0)} className="cursor-pointer h-12 w-full rounded-2xl bg-[#E8F0D8] border border-[#D5DFC2] flex items-center p-5">Public Profile</div>
					<div onClick={()=>setmenu(1)} className="cursor-pointer h-12 w-full rounded-2xl bg-[#E8F0D8] border border-[#D5DFC2] flex items-center p-5">Profile configuration</div>
					<div onClick={()=>setmenu(2)} className="cursor-pointer h-12 w-full rounded-2xl bg-[#E8F0D8] border border-[#D5DFC2] flex items-center p-5">Logout</div>
				</div>
			)}
			{(menu===0 || username!==user?.username) && <div className="flex-1 p-10 px-50 bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl min-h-full h-auto">
				<div className="flex items-center">
					<div className="w-20 h-20 m-5 overflow-hidden rounded-full relative group item-stretch">{username===user?.username && <label htmlFor="ppinp" className="absolute inset-0 hidden group-hover:flex items-center justify-center bg-black/40  rounded-full group-hover:cursor-pointer"><Camera/><input id="ppinp" type="file" className="hidden" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={(e)=>handelpp(e)}/></label>}<img src={pp} alt="user"/></div>
					<div className="flex items-center flex-1 font-bold text-xl">{username}</div>
					{username!==user?.username && <Link className="ml-auto cursor-pointer relative" href={`/inbox`}><UserPlus onClick={()=>addfriend()}/></Link>}
				</div>
				{userdta?.bio && username!==user?.username && <p className="ml-30">{userdta.bio}</p>}
				{username===user?.username && (editbio ? <form onSubmit={(e)=>savebio(e)} className="flex flex-col items-end h-30"><input className="w-full h-7 bg-gray-300 focus:outline-none focus:border-gray-500 border-gray-400 rounded-lg border pl-1 m-2" maxLength={150} value={bio} onChange={(e)=>setbio(e.target.value)}/><p>{bio.length||0}/150</p><input type="submit" className="bg-green-500 p-2 rounded-xl w-17 cursor-pointer" value="save"/></form> : <div className="flex justify-center"><p>{userdta?.bio || "No bio"}</p> <SquarePen onClick={()=>seteditbio(!editbio)} className="cursor-pointer"/></div>)}
				<div className="underline decoration-dotted ml-30"><div>{userdta?.friends.length} friends</div></div>
				<div className="border-t-1 border-gray-300 mt-3">
					{userdta?.socials && Object.keys(userdta.socials).length>0 ? Object.entries(userdta?.socials).map(([key, value])=>(
						<div key={key} className="flex items-center ml-30 m-3 flex"><img className="h-7 w-7" src={`https://www.google.com/s2/favicons?domain=${new URL(value.includes("://") ? value : `http://${value}`).hostname}&sz=10`} /><a className="m-1 flex-1" href={value} target="_blank">{key}</a> {username === user?.username && <Trash className="h-7 cursor-pointer" onClick={()=>delmedia(key)}/>}</div>
					)) : <div className="flex items-center justify-center text-gray-500">{username} doesn't have any social account linked</div>}
					{username === user?.username && <form className="flex flex-col items-end" onSubmit={(e)=>{addmedia(e)}}><div className="flex h-10 w-full py-2 px-2 bg-gray-300 rounded-lg gap-2"><input onChange={(e)=>{setsslttl(e.target.value)}} value={sslttl} placeholder="Title" required className="w-1/3 h-full border border-gray-400 rounded-lg focus:outline-none focus:border-gray-500"/><input required onChange={(e)=>{setssllnk(e.target.value)}} value={ssllnk} placeholder="link" className="focus:outline-none focus:border-gray-500 border border-gray-400 rounded-lg flex-1 h-full"/></div> <input className="bg-green-500 w-20 h-10 p-1 mt-2 rounded-xl cursor-pointer" type="submit" value="+ Add"/></form>}
				</div>
			</div>}
			{menu === 1 && username===user?.username && <form onSubmit={(e)=>saveconfig(e)} className="flex-1 p-10 px-50 bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl min-h-full h-auto flex flex-col items-end">
				<div className="w-full flex gap-2"><p>Backup Email</p> {!editmail ? (<p className="bg-gray-300 rounded-lg border border-gray-400 pl-1 flex-1 text-gray-500">{mail || "None"}</p>) : (<input type="email" className="flex-1 bg-gray-300 rounded-lg pl-1 focus:outline-none focus:border-gray-500 border border-gray-400" value={mail} onChange={(e)=>setmail(e.target.value)}/>) } <SquarePen onClick={()=>seteditmail(!editmail)} className="cursor-pointer"/></div>
				<div className="w-full flex items-center mt-4 relative z-0"><label>Enable 2FA</label> <label className=" ml-7 relative inline-flex items-center cursor-pointer"> <input type="checkbox" checked={tfa} onChange={()=>settfa(!tfa)} className="sr-only peer"/> <div className=" relative w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-green-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"></div></label></div>
				<div className="w-full my-2 flex gap-2"><p>Change password</p> <input value={pass} onChange={(e)=>setpass(e.target.value)} type="password" className="bg-gray-300 rounded-lg pl-1 focus:outline-none focus:border-gray-500 border border-gray-400"/></div>
				{error && <p className="w-full text-xs text-red-500 bg-red-300 border border-red-500 m-1 rounded-md p-1 text-center">{error}</p>}
				{conform && <div className="bg-green-300 m-1 p-1 border border-green-500 text-green-600 rounded-lg w-full text-sm text-center"><Link href={`/${username}/verconfig`} className="text-teal-600 underline">Click here</Link> to conform your config details</div>}
				{message && <div className="bg-green-300 m-1 p-1 border border-green-500 text-green-600 rounded-lg w-full text-sm text-center">{message}</div>}
				<input type="submit" value="submit" className="w-20 p-2 bg-green-500 cursor-pointer rounded-xl m-5"/>
			</form>}
			{menu === 2 && username===user?.username && <div className="flex-1 p-10 px-50 bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl min-h-full h-auto flex justify-center itmes-center ">
				<div className="h-45 w-76 bg-[#E8F0D8] border border-[#D5DFC2] p-5 rounded-3xl flex flex-col">
					<h2 className="font-bold text-xl border-b border-gray-500 mb-5 pb-2">Are You Sure?</h2>
					<p className="font-bold-400">You want to logout?</p>
					<button onClick={()=>logout()} className="bg-red-500 border border-red-700 w-full p-2 mt-auto rounded-xl font-bold text-[#ffffff] cursor-pointer hover:bg-red-600">Logout</button>
				</div>
                        </div>}
		</div>
	)
}
