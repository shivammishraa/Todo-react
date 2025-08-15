import {http} from './http'

export const toDosApi = {
    async list ({userId, _page=1, _limit = 10, _sort="id", _order='desc'}) {
        const params = {userId, _page, _limit, _sort, _order}
        const res = await http.get("/todos", {params})
        return res.data
    },

    async create(todo) { //title, completed, userId
        const res = await http.post("/todos", todo, {
            headers:{"Content-Type" : "application/Json"}
        })
        return res.data
    },

    async remove(id) {
        await http.delete(`/todos/${id}`)
        return true
    },
    async update(id, completed){
        const res = await http.patch(`/todos/${id}`,completed)
        return res.data
    }
}