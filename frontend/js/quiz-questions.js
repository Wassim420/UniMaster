/** Questions for each quiz. `correct` is the index of the right option. */
const QUIZZES = {
    computerScience: {
        title: 'Computer Science',
        questions: [
            {
                question: "What is the time complexity of binary search?",
                options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
                correct: 1,
                explanation: "Binary search has O(log n) time complexity because it halves the search space with each comparison."
            },
            {
                question: "Which data structure uses LIFO (Last In, First Out)?",
                options: ["Queue", "Stack", "Tree", "Graph"],
                correct: 1,
                explanation: "A Stack is a LIFO data structure where the last element added is the first one removed."
            },
            {
                question: "What does HTTP stand for?",
                options: ["HyperText Transfer Protocol", "High Tech Transfer Protocol", "Home Tool Transfer Protocol", "Hyperlink Text Transfer Protocol"],
                correct: 0,
                explanation: "HTTP stands for HyperText Transfer Protocol, the foundation of data communication for the World Wide Web."
            }
        ],
    },
    mathematics: {
        title: 'Mathematics',
        questions: [
            {
                question: "What is the derivative of x²?",
                options: ["x", "2x", "x²", "2"],
                correct: 1,
                explanation: "Using the power rule, the derivative of x² is 2x."
            },
            {
                question: "What is the value of π (pi) to two decimal places?",
                options: ["3.14", "3.41", "3.12", "3.16"],
                correct: 0,
                explanation: "π is approximately 3.14159, so to two decimal places it's 3.14."
            },
            {
                question: "What is the integral of 1/x?",
                options: ["ln|x| + C", "1/x² + C", "x + C", "e^x + C"],
                correct: 0,
                explanation: "The integral of 1/x is ln|x| + C, where C is the constant of integration."
            }
        ],
    },
    physics: {
        title: 'Physics',
        questions: [
            {
                question: "What is Newton's First Law of Motion?",
                options: ["F = ma", "Every action has an equal and opposite reaction", "An object keeps its state of rest or motion unless a force acts on it", "Energy cannot be created or destroyed"],
                correct: 2,
                explanation: "Newton's First Law states that an object at rest stays at rest and an object in motion stays in motion unless acted upon by an external force."
            },
            {
                question: "What is the speed of light in vacuum?",
                options: ["299,792,458 m/s", "300,000,000 m/s", "299,000,000 m/s", "301,000,000 m/s"],
                correct: 0,
                explanation: "The speed of light in vacuum is exactly 299,792,458 meters per second."
            }
        ],
    }
};
