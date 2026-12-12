"use server"

import { revalidatePath, revalidateTag } from "next/cache";
import { getSession } from "../auth/auth";
import connectDB from "../db";
import { Board, Column, JobApplication } from "../models";

interface JobApplication{
        company:string;
        position:string;
        location?:string;
        boardId: string;
        columnId: string;
        notes?:string;
        salary?:string;
        jobUrl?:string;
        tags?:string[];   
        description?:string;
}
export async function createJobApplication(data:JobApplication){
    const session = await getSession()
    if(!session?.user){
        return {error:"unauthorized"}
    }
    await connectDB()
    const {
        company,
        position,
        location,
        boardId,
        columnId,
        notes,
        salary,
        jobUrl,
        tags,  
        description
    } = data
    if(!company || !position || !columnId || !boardId){
        return {error:"Missing required fields"}
    }
    const board = await Board.findOne({
        _id:boardId,
        userId:session.user.id
    })
    if(!board){
        return {error:"Board not found"}
    }
    const column = await Column.findOne({
        _id:columnId,
        boardId
    }) 
    if(!column){
        return {error:"Board not found"}
    }
    const maxOrder = (await JobApplication.findOne({columnId}).sort({order:-1}).select("order").lean()) as {order: number} | null
    const jobApplication = await JobApplication.create({
        company,
        position,
        location,
        boardId,
        columnId,
        notes,
        salary,
        jobUrl,
        userId:session.user.id,
        tags:tags || [],  
        description,
        status:"applied",
        order:maxOrder ? maxOrder.order + 1 : 0
    })
    await Column.findByIdAndUpdate(columnId,{
        $push:{jobApplications:jobApplication.id}
    })
    revalidateTag("board", "max")
    revalidatePath("/dashboard") // revalidate the cache data
    return {data:JSON.parse(JSON.stringify(jobApplication))}
}

export async function updateJobApplication(
    id:string,
     updates:{
        company?:string;
        position?:string;
        location?:string;
        columnId?: string;
        notes?:string;
        salary?:string;
        jobUrl?:string;
        tags?:string[];   
        description?:string;
        order?:number
}) {
    
    const session = await getSession()
    if(!session?.user){
        return {error:"Unauthorized"}
    }
    const jobApplication = await JobApplication.findById(id)
    if(!jobApplication){
        return {error:"Job application not found"}
    }
    if(jobApplication.userId !== session.user.id){
        return {error:"Unauthorized"}
    }
    const {columnId,order,...otherUpdates}= updates
    const updatesToApply : Partial<{
        company: string;
        position: string;
        location: string;
        notes: string;
        salary: string;
        jobUrl: string;
        columnId?: string;
        order: number;
        tags: string[];
        description: string;
    }>=otherUpdates
    const currentColumnId= jobApplication.columnId.toString()
    const newColumnId= columnId?.toString()
    const isMovingToDifferentColumn = newColumnId && newColumnId !== currentColumnId
    if(isMovingToDifferentColumn){
        await Column.findByIdAndUpdate(currentColumnId,{
            $pull:{jobApplications:id},
        })
        const jobsTargetColumn = await JobApplication.find({
            columnId:newColumnId,
            _id:{$ne:id}
        }).sort({order:1}).lean()
        let newOrderValue:number
        if(order !== undefined && order !== null){
            // let newOrderValue:number
            newOrderValue = order * 100
            const jobsThatNeedToShift = jobsTargetColumn.slice(order)
            for (let job of jobsThatNeedToShift) {
                await JobApplication.findByIdAndUpdate(job._id,{
                    $set:{order:job.order + 100}
                })
                
            }
        }else{
            if(jobsTargetColumn.length>0){
                const lastJobOrder = jobsTargetColumn[jobsTargetColumn.length -1].order || 0
                newOrderValue = lastJobOrder + 100
            }else{
                newOrderValue = 0
            }
        }
        updatesToApply.columnId = newColumnId
        updatesToApply.order = newOrderValue
        await Column.findByIdAndUpdate(newColumnId, {
            $push: { jobApplications: id }
        })
    }else if(order !== undefined && order !== null){
        const otherJobInColumn = await JobApplication.find({
            columnId:currentColumnId,
            _id:{$ne:id}
        }).sort({order:1}).lean()
        const currentJobOrder = jobApplication.order || 0
        const currentPosiyionIndex = otherJobInColumn.findIndex((job)=> job.order > currentJobOrder)
        const oldPositionIndex  = currentPosiyionIndex  === -1 ? otherJobInColumn.length : currentPosiyionIndex
        const newOrderValue = order * 100
        if(order < oldPositionIndex){
            const jobsToShiftDown = otherJobInColumn.slice(order, oldPositionIndex)
            for(const job of jobsToShiftDown){
                await JobApplication.findByIdAndUpdate(job._id,{
                    $set:{order:job.order + 100}
                })
            }
        }else if(order> oldPositionIndex){
            const jobsToShiftUp = otherJobInColumn.slice(oldPositionIndex, order)
            for(const job of jobsToShiftUp){
                const newOrder = Math.max(0,job.order - 100)
                await JobApplication.findByIdAndUpdate(job._id,{
                    $set:{order:newOrder}
                })
            }
        }
        updatesToApply.order = newOrderValue
    }
    const updated = await JobApplication.findOneAndUpdate({_id:id}, updatesToApply,{
        new: true
    })
    revalidateTag("board", "max")
    revalidatePath("/dashboard")
    return {data:JSON.parse(JSON.stringify(updated))}
}