"use client"
import {useEffect, useState, useRef} from "react"
import {socket} from "@/lib/socket"
import {SendHorizontal, EllipsisVertical} from "lucide-react"

export default function Inbox(){
	const [user, setuser] = useState(null)
	const [menu, setmenu] = useState([])
	const [inbox, setinbox] = useState([])
	const [option, setoption] = useState(null)
	const [chat, setchat] = useState(null)
	const [showoption, setshowoption] = useState(false)
	const [msg, setmsg] = useState("")
	const [query, setquery] = useState("")
	const chatref = useRef(null)
	
	useEffect(()=>{
		if (!socket.connected){
			socket.disconnect()
			socket.connect()
		}
	})

	useEffect(()=>{
		const fetchdata = async ()=>{
			try {
				const res = await fetch("/api/inbox/menu")
				if (!res.ok){
					console.log("err")
					console.log(res)
					return 
				}
				const data = await res.json()
				console.log("success")
				console.log(data)
				setmenu(data)
			} catch(error){
				console.log(error)
			}
		}
		const fetchuser = async ()=>{
			try{
				const res = await fetch("/api/auth/me")
				if (!res.ok){
					console.log("err")
					console.log(res)
					return
				}
				const data = await res.json()
				console.log(data)
				setuser(data.user)
			}catch (error){
				console.log(error)
			}
		}
		fetchdata()
		fetchuser()
	},[])
	useEffect(()=>{
		const fetchdata = async ()=>{
			try{
				if(query!==""){
					const res = await fetch(`/api/inbox/search?q=${query}`)
					if (!res.ok){
						console.log("err")
					}
					const data = await res.json()
					setmenu(data.users)
				}else{
					const res = await fetch("/api/inbox/menu")
	                                if (!res.ok){
        	                                console.log("err")
                	                        console.log(res)
                        	                return
                                	}
	                                const data = await res.json()
        	                        //console.log("success")
                	                //console.log(data)
                        	        setmenu(data)

				}
			} catch (error){
				console.log(error)
			}
		}
		fetchdata()
	}, [query])
	useEffect(()=>{
		const fetchdata = async ()=>{
			try{
				if (!chat){
					return
				}
				const res = await fetch(`/api/inbox/${chat}`)
				const data = await res.json()
				setinbox({"message":data.message.message, "profilepic": data.profile_pic.profile_pic})
				console.log(inbox)
				//console.log(data)
				const opres = await fetch(`/api/user/${chat}`)
				const opdata = await opres.json()
				console.log("opdata",opdata)
				setoption(opdata)
			} catch(error){
				console.log(error)
			}
		}
		fetchdata()
		setmenu(prev=>prev.map(item=>item.username===chat? {...item, isread: true}: item))
	},[chat])

	const handelnewmsg = async (data)=>{
		if (data.username===chat){
			setinbox(prev=>({...prev, message:[...(prev?.message || []), data]}))
			const mark = await fetch(`/api/${chat}/mark`)
			console.log(mark)
		}
		setmenu(prev=> prev.find(item => item.username === data.username) ? [{username:data.username, profilepic:data.profilepic, isunread:true}, ...prev.filter(item=> item.username !==  data.username)]: [{username:data.username, profilepic: data.profilepic, isread:true}, ...prev])
	}

	useEffect(()=>{
		socket.connect()
		socket.on("new_message", (data)=>handelnewmsg(data))
	})
	
	useEffect(()=>{
		if (chatref.current){
			chatref.current.scrollTop = chatref.current.scrollHeight
		}
	}, [inbox])

	const sendmsg = ()=>{
		const time = new Date()
		socket.timeout(5000).emit("send_message", {"message":msg, "reciver": chat, "time": time}, (err, res) => {
				if(err){
					console.log(err)
					alert("API connection error")
				}
				if (res?.status==="success"){
					setinbox((prev)=> ({ ...prev, message:[...(prev?.message || []), {"reciver":chat, "message":msg, "time": time}]}))
					setmsg("")
					setinbox((prev)=>({...prev, message:prev.message.map(item=> ({...item, Isread:item.sender === chat ? true : item.Isread||false}))}))
					setmenu((prev)=>[...prev.filter(item=>item.username===chat), ...prev.filter(item=>item.username!==chat)])
				}
			}
		)
	}

	return (<div className="pt-50 p-20 flex gap-4 bg-[#FFF8E7] h-screen">
		<div className="w-1/3 bg-[#FFFFFF] h-full border-1 border-[#e4dfc9] rounded-3xl p-5 overflow-auto">
			<div className="w-full h-10 mb-4 "><input className=" bg-[#FFEBC1] rounded-4xl w-full h-10 pl-3 border border-[#E4DFC9] focus:outline-none focus:border-[#E4DFD2] focus:bg-[#FFEFC5] focus:border-2" onChange={(e)=>setquery(e.target.value)} placeholder="Search"/></div>
			{menu ? menu.map((item,index) =>(
				<div onClick={(e)=>setchat(item.username)} className={`hover:cursor-pointer rounded-3xl h-14 p-2 flex gap-3 items-center bg-[#FFF1CC] hover:bg-[#FFEBC0] border border-[#E4DFC9] mb-5 ${item.username===chat && "bg-[#ffeabf]"}`} key={index}>
					<img className="h-10 rounded-full aspect-square" alt="user" src={item.profile_pic}/>
					<p className="overflow-hidden flex-1 font-semibold">{item.username}</p>
					{!item.isread && chat !==item.username ? <div className="bg-red-700 rounded-full w-2 h-2 mr-5 shrink-0"/> : <></>}
					{chat === item.username && <EllipsisVertical className="color-black" onClick={()=>setshowoption(!showoption)}/>}
				</div>
			)) : <p className="h-full w-full items-center flex justify-center">No messages sent or recived</p>}
		</div>
		<div className="flex-1 bg-[#FFFFFF] h-full border-1 border-[#e4dfc9] rounded-3xl p-5">
			{chat!==null && inbox ?(
				<div className="flex h-full flex-col">
					<div className="flex h-10 w-full border-b-1 border-grey-500 justify-center p-1"><img className="aspect-square rounded-full h-full mr-1" src={inbox?.profilepic}/><p>{chat}</p><EllipsisVertical onClick={()=>setshowoption(!showoption)} className="ml-auto color-black cursor-pointer"/></div>
					<div ref={chatref} className="w-full overflow-y-auto">{inbox?.message?.map((item,index) =>(
						<div key={item._id||index} className="group">
							<div className="hidden  text-sm h-3 text-gray-500 group-hover:block text-center">{new Date(item.time).toLocaleString(undefined, {year:"numeric", month:"short", day:"numeric", hour:"2-digit", minute:"2-digit"})}</div>

						<div key={item._id || index} className={`flex items-center group ${item.sender===chat ? "" : "flex-row-reverse"} m-5`}>
							<img src={item?.sender===chat ? inbox?.profilepic : user?.profile_pic} alt="user" className="h-10 w-10 rounded-full"/>
							<p className={`rounded-xlmax-w-2/3 m-2 bg-[#d3d3ce] rounded-md p-2 ${item.sender===chat? "rounded-bl-none" : "rounded-br-none"}`}>{item.message}</p>

							{item.sender===chat && item.Isread===false ? <div className="h-1 w-1 bg-red-600 rounded-full"></div> : ""}
						</div>
						</div>
					))}
					</div>
				

				<div className="mt-auto w-full flex h-10 bg-[#fff3cc] justify-center items-center rounded-lg focus-within:outline-2 outline-[#dfe3cc]">
					<input type="text" className="w-full bg-[#fff3cc] focus:outline-none focus:ring-0 p-2 pr-12 h-full rounded-lg" placeholder="Write a message" value={msg} onChange={(e)=>setmsg(e.target.value)} onKeyDown={(e)=>{e.key==='Enter'? sendmsg() :null}}/>
					<SendHorizontal color="#025f5f" className="cursor-pointer" onClick={sendmsg}/>
				</div>
				</div>

				) : <p className="flex h-full justify-center items-center">No chat selected</p>
			}
		</div>
		{showoption && option ? <div className={`w-1/3 bg-[#FFFFFF] overflow-auto h-full border-1 border-[#e4dfc9] rounded-3xl p-5 ${showoption ? "" : "hidden"}`}>
			<div className="w-full h-30 my-10 flex justify-center"><img className="w-30 h-30 rounded-full" alt="User" src={option.profile_pic}/></div>
			<div className="w-full"><p className="w-full text-center font-semibold">{option.username}</p></div>
			<div>{option.bio && <p>{option.bio}</p>}</div>
			<div className="border-t-1 border-gray-300 p-5">{option.socials && Object.keys(option.socials).length>0 ? Object.entries(option.socials).map(([key,value])=>(
				<div key={key} className="w-full flex items-center h-14"><img src={`https://www.google.com/s2/favicons?domain=${new URL(value.includes("://") ? value : `http://${value}`).hostname}&sz=10`} className="h-10 w-10 rounded-lg mr-1"/> <p>{key}</p></div>
			))
			:
			<div>{option.username} doesn't have any social account linked</div>
			}</div>
			
		</div> : ""}
	</div>)
}
