"use client"
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useState } from "react";
import { JobApplication } from "@/lib/models";
import { createJobApplication } from "@/lib/actions/job-applications";

interface CreateJobApplicationDialogProps{
    columnId:string;
    boardId:string
}
const INITALFORMDATA= {
        company:"",
        location:"",
        position:"",
        description:"",
        salary:"",
        notes:"",
        jobUrl:"",
        tags:""
}
export default function CreateJobApplicationDialog({columnId,boardId}:CreateJobApplicationDialogProps){
    const [open, setOpen] = useState(false)
    const [formData, setFormData] = useState(INITALFORMDATA)
    async function handleSubmit(e:React.FormEvent){
        e.preventDefault()
        try {
            const res =await createJobApplication({...formData,columnId, boardId, tags:formData.tags.split(",").map((t)=>t.trim()).filter((t)=>t.length >0)})
            if(!res.error){
                setFormData(INITALFORMDATA)
                setOpen(false)
            }else{
                console.log("failed")
            }
        } catch (error) {
            console.log(error);
            
        }
    }
    return(
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                <Button>
                    <Plus/>
                    Add Job
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add Job Application</DialogTitle>
                    <DialogDescription>Track a new job application</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                <Label htmlFor="company">Company *</Label>
                                <Input 
                                    id="company"
                                    required
                                    value={formData.company}
                                    onChange={(e)=>setFormData({...formData, company:e.target.value})}
                                />
                                </div>
                                <div className="space-y-2">    
                                <Label htmlFor="position">Position *</Label>
                                <Input 
                                    id="position"
                                    required
                                    value={formData.position}
                                    onChange={(e)=>setFormData({...formData, position:e.target.value})}
                                />
                                </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                    <Label htmlFor="location">Location</Label>
                                    <Input 
                                        id="location" 
                                        value={formData.location}
                                        onChange={(e)=>setFormData({...formData, location:e.target.value})}
                                    />
                                    </div>
                                    <div className="space-y-2">    
                                    <Label htmlFor="salary">Salary</Label>
                                    <Input 
                                        id="salary"
                                        value={formData.salary}
                                        placeholder="e.g., $100k - $150k"
                                        onChange={(e)=>setFormData({...formData, salary:e.target.value})}
                                    />
                                    </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="jobUrl">Job URL</Label>
                            <Input 
                                id="jobUrl"
                                placeholder="https://..."
                                value={formData.jobUrl}
                                onChange={(e)=>setFormData({...formData, jobUrl:e.target.value})}
                            />
                        </div>    
                        <div className="space-y-2">
                            <Label htmlFor="tags">Tags (comma-separated)</Label>
                            <Input 
                                id="tags"
                                value={formData.tags}
                                placeholder="React, tailwind, High pay"
                                onChange={(e)=>setFormData({...formData, tags:e.target.value})}
                            />
                        </div> 
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea 
                                id="description"
                                rows={3}
                                value={formData.description}
                                placeholder="Brief description of the role."
                                onChange={(e)=>setFormData({...formData, description:e.target.value})}
                            />
                        </div> 
                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                rows={4} 
                                id="notes"
                                value={formData.notes}
                                onChange={(e)=>setFormData({...formData, notes:e.target.value})}    
                            />
                        </div> 
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={()=>setOpen(false)}>cancel</Button>
                        <Button type="submit" >Add Application</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}