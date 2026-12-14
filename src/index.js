const express = require("express");
const app = express();
app.use(express.json());
app.get("/", (req, res) => {
    res.json({ message: "Restaurant order system" });
});
app.listen(3000, () => {
    console.log("Server started on port 3000");
});