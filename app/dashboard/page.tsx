
import KanbanBoard from "@/components/kanbanBoard";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board } from "@/lib/models";
import { cacheTag } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function getBoard(userId:string){
    "use cache"
    cacheTag("board")
await connectDB()
    const boardDoc=await Board.findOne({
        userId,
        name: "Job Hunt"
    }).populate({
        path:"columns",
        populate:{
            path:"jobApplications"
        }
    })   
    if(!boardDoc) return null
    const board = JSON.parse(JSON.stringify(boardDoc)) 
    return board
}
async function DashboardPageWrapper() {
    const session = await getSession()
if (!session?.user) redirect("/sign-in")
    const board = await getBoard(session?.user.id || "")
    console.log(session.user.id);
    
    return (
        <div className="min-h-screen bg-white">
            <div className="container mx-auto p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-black">{board.name}</h1>
                    <p className="text-gray-600">Track your job application</p>
                </div>
                <KanbanBoard board={board} userId={session.user.id}/>
            </div>
        </div>
    )
    
}
export default async function Dashboard(){
    return (
        <Suspense fallback={<p>Loading..</p>}>
            <DashboardPageWrapper/>
        </Suspense>
    )
    
    
}