const range = (inicio, fin, step = 1) => {

    let aux = []

    if (step < 0) {
        for (let i = fin; i > inicio; i += step) {
            aux.push(i)
        }
        return aux
    } else {
        for (let i = inicio; i <= fin; i += step) {
            aux.push(i)
        }
        return aux
    }

}

const sum = (lista) => {
    let total = 0
    for (let i = 0; i < lista.length; i++) {
        total += lista[i]
    }
    return total
}

const wrapper = (n, message, action) => {
    for (let i = 0; i <= n; i++) {
        action(message)
    }
}

// wrapper(5, "hola mundo", (m) => console.log(m) )

const sandwich = {
    bread: "dutch crunch",
    meat: "tuna",
    cheese: "swiss",
    toppings: ["lettuce", "tomato", "mustard"]
};

const {bread, meat} = sandwich
console.log(bread, meat)
