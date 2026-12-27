import ProfilePage from "./profile.js"
export default async function profile({params}){
	const {username} = await params
	return (<ProfilePage username={username}/>)
}
