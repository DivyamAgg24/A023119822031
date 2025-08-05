import { v4 } from "uuid"

export function createUrl(){
    return v4().slice(0, 8);
}