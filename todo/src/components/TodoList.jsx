import { useEffect, useState } from "react";
import { toDosApi } from "../api/toDosApi";
import ToDoForm from "./TodoForm";

export default function TodoList({user,}){
    const [todos, setTodos ]= useState([])
    const [status, setStatus] = useState("idle")
    const [error, setError] = useState(null)
    const [page, setPage] = useState(1)
    const limit = 5


    useEffect(()=>{
        async function load(){
            try{
                setStatus("loading")
                setError(null)
                const data = await toDosApi.list({userId: user.id, _page:page, _limit:limit})
                setStatus("success")
                setTodos(data)
            }catch(err){
                setStatus("error")
                setError(err.message)
            }
        }
        load()
    },[user.id, page])


     function handleCreated (newTodo) {
        setTodos(prev=>[ ...prev,newTodo])
    }

    async function handleDelete (id){
        //step1: Delete form ui
        const ok = confirm("Delete this Todo?")
        if(!ok) return
        const prev = todos

        setTodos(prev.filter(t => t.id!=id))

        //step2: Delete from Backend
        try{
            await toDosApi.remove(id)
        }catch(err) {
            alert("Delete Failed" + err.message)
            setTodos(prev)
        }

    }

     async function handleToggle(id, completed) {
            const prev = todos;
            const updatedTodos = todos.map(t=>t.id === id ? {...t, completed: !completed} : t);
            setTodos(updatedTodos);

            try{
                await toDosApi.update(id, {completed: !completed});
            } catch (err) {
                alert("update failed: " + err.message);
                setTodos(prev)
            }
        }

    return (
        <section>
            <ToDoForm userId={user.id} handleCreated={handleCreated}></ToDoForm>
            <div className="pagination">
                <button onClick={() => setPage(prev => Math.max(prev - 1, 1))} disabled={page === 1}>Prev</button>
                {page}
                <button onClick={() => setPage(prev => prev + 1)} disabled={todos.length < limit}>Next</button>
            </div>
            {status === "loading" && <p className="statis">Loading ToDos...</p>}
            {status === "error" && <p className="statis">Error: {error}</p>}
            {status === "success" && todos.length === 0 && <p>No ToDos Yet</p>}

            {status === "success" && todos.length> 0 && (
                <ul className="todo-list">
                    {todos.map((t)=>{
                        return <li key={t.id} className="todo-item">
                            <label className="todo-label">
                            <input type="checkbox" checked={t.completed} onChange={()=>handleToggle(t.id,t.completed)}></input>
                            <span className={t.completed ? "completed" : ""}>{t.title}</span>
                            </label>
                            <button className="delete-btn" onClick={()=>{
                                handleDelete(t.id)}}>Delete</button>
                        </li>
                    })}
                </ul>
            )}
        </section>
    )
}