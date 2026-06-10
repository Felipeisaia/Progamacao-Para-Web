const express = require("express")
const cors = require("cors")

const app = express()

app.use(cors());

app.use(express.json());




let usuarios = [
    {id: 1, nome: "Gabriel"},
    {id: 2, nome: "Felipe"}
]


app.post("/usuarios", (req, res) => {
    const novoUsuario = {
        id: usuarios.length + 1,
        nome: req.body.nome
    }

    usuarios.push(novoUsuario)

    res.status(201).json(novoUsuario)

    
})




app.get("/usuarios", (req, res) => {
    console.log(usuarios)
    res.json(usuarios)


})


app.listen(3000, () => {
    console.log("Servidor on")
})