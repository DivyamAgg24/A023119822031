const Stacks = ["backend", "frontend"]
const Levels = ["debug", "info", "warn", "error", "fatal"]
const BackendPackages = ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service", "auth", "config", "middleware", "utils"]

async function Log(stack: string, level: string, pack: string, message: string){

    // Check if the stack, level, and package are from the defined lists

    if (!Stacks.includes(stack)) {
        throw new Error(`Invalid stack type sent. You sent ${stack}. Choose only from ${Stacks.join(", ")}`)
    }
    if (!Levels.includes(level)) {
        throw new Error(`Invalid level type sent. You sent ${level}. Choose only from ${Levels.join(", ")}`)
    }
    if (!BackendPackages.includes(pack)) {
        throw new Error(`Invalid package type sent. You sent ${pack}. Choose only from ${BackendPackages.join(", ")}`)
    }

    // Create body to be sent with Test API request
    const data = {
        "stack": stack,
        "level": level,
        "package": pack,
        "message": message
    }
    try{
        const response = await fetch("http://20.244.56.144/evaluation-service/logs", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                "Authorization" : "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhZ2dhcndhbGRpdnlhbTIwMDRAZ21haWwuY29tIiwiZXhwIjoxNzU0MzgwODIxLCJpYXQiOjE3NTQzNzk5MjEsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIyOWFhZGNjOC1lOWNkLTQyOWQtOTZmMC00MGFlOTViZTE2NjUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJkaXZ5YW0gYWdnYXJ3YWwiLCJzdWIiOiIxZDM2N2VhMC02MDQ2LTRlYTAtODEyYi0zYjg0OTdjODNmMjEifSwiZW1haWwiOiJhZ2dhcndhbGRpdnlhbTIwMDRAZ21haWwuY29tIiwibmFtZSI6ImRpdnlhbSBhZ2dhcndhbCIsInJvbGxObyI6ImEwMjMxMTk4MjIwMzEiLCJhY2Nlc3NDb2RlIjoiRnpSR2pZIiwiY2xpZW50SUQiOiIxZDM2N2VhMC02MDQ2LTRlYTAtODEyYi0zYjg0OTdjODNmMjEiLCJjbGllbnRTZWNyZXQiOiJTWGRYa3d0eGFzSFdSQ0J2In0.8LgAzFIrt9wcnWVUUxnm4o5atbn-L6NyPmWDLuwASDg"
            },
            body: JSON.stringify(data)
        })
        
        if(!response.ok){
            const error = await response.text()
            throw new Error(`Test API failed (${response.status}): ${error}`);
        }

        // Return a success message once the Log middleware execution is successfully completed
        // console.log(response)
        return {success: true}
    } catch (e){
        throw new Error("Failed to hit the Test API and send log")
    } 
}
export default Log