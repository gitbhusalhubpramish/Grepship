import Verconfig from "./verconfig.js"
export default async function verconfigpage({params}){
	const {username} = await params
	return (
		<Verconfig username={username}/>
	)
}
