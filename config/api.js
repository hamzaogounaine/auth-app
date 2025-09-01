const  axios  = require("axios");

const api = axios.create({
    baseURL : process.env.NEXT_PUBLIC_BACKEND_URL,
    withCredentials : true
})

module.exports = api