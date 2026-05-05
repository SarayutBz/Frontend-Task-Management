export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  owner_name: string;
  role: "owner" | "member";
  created_at: string;
}

export interface Task {
  id: number;
  project_id: number;
  assignee_id: number | null;
  assignee_name: string | null;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  position: number;
  created_at: string;
}

export interface Board {
  todo: Task[];
  in_progress: Task[];
  done: Task[];
}

export interface Comment {
  id: number;
  task_id: number;
  user_id: number;
  author_name: string;
  body: string;
  created_at: string;
}

export interface Member {
    id:number
    name:string
    email:string
    role:'owner' | 'member'
    joined_at:string
}

