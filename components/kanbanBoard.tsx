"use client"

import { Board, Column, JobApplication } from "@/lib/models/models.types";
import { Calendar, CheckCircle2, Mic, Award, XCircle, MoreHorizontal, MoreVertical, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import CreateJobApplicationDialog from "./create-job-dialog";
import JobApplicatioCard from "./job-application-card";
import { useBoard } from "@/lib/hooks/useBoard";

interface KanbanBoardProps{
    board:Board;
    userId:string
}
interface ColConfig {
    color:string,
    icon:React.ReactNode
}
const COLUMN_CONFIG : Array<ColConfig> = [
    {
    color: "bg-cyan-500",
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    color: "bg-purple-500",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  {
    color: "bg-green-500",
    icon: <Mic className="h-4 w-4" />,
  },
  {
    color: "bg-yellow-500",
    icon: <Award className="h-4 w-4" />,
  },
  {
    color: "bg-red-500",
    icon: <XCircle className="h-4 w-4" />,
  },
];

function DroppableColumn({column, config, boardId, sortedColumns}:{column:Column, config:ColConfig, boardId:string, sortedColumns:Column[]}){
    const sortedJobs = column.jobApplications.sort((a,b)=> a.order - b.order) || []
    return (
        <Card className="min-w-[300px] flex-shrink-0 shadow-md p-0">
            <CardHeader className={`${config.color} text-white rounded-t-lg pb-3 pt-3`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {config.icon}
                        <CardTitle className="text-white text-base font-semibold">
                            {column.name}
                        </CardTitle>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger >
                            <MoreVertical className="h-4 w-4"/>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {/* <DropdownMenu> */}
                                <DropdownMenuItem className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4"/>
                                    Delete Column
                                </DropdownMenuItem>
                            {/* </DropdownMenu> */}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent className="space-y-2 pt-4 bg-gray-50/50 min-h-[400px] rounded-b-lg ">
            {
                sortedJobs.map((j,k)=>(
                    <SortableJobCard key={j._id} job={{...j, columnId: column._id}} columns={sortedColumns} />
                    // <SortableJobCard key={k} job={{...j,columnId:j._id || column._id}} columns={sortedColumns} />
                ))
            }
            <CreateJobApplicationDialog columnId={column._id} boardId={boardId}/>
            </CardContent>
        </Card>
    )
}
function SortableJobCard({job, columns}:{job:JobApplication, columns:Column[]}){
    return(
        <div>
            <JobApplicatioCard job={job} columns={columns}/>
        </div>
    )
}
export default function KanbanBoard({
    board, userId
}:KanbanBoardProps){
    const {columns,moveJob} = useBoard(board)
    // const columns = board.columns
    const sortedColumns = columns?.sort((a,b)=> a.order - b.order ) || []
    return (
        <>
            <div>
                <div>
                    {columns.map((col, key)=>{
                        const config = COLUMN_CONFIG[key] || {
                            color: "bg-cyan-500",
                            icon: <Calendar className="h-4 w-4" />,
                        }
                        
                            return <DroppableColumn key={col._id} boardId={board._id} column={col} config={config} sortedColumns={sortedColumns} />
                        // return <DroppableColumn boardId={board._id} column={col} config={config} sortedColumns={sortedColumns}/>
                    })}
                </div>
            </div>
        </>
    )
}