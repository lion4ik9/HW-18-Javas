const studentsData = './students.json'
const tableBody = document.querySelector('tbody')
const editBtn = document.querySelector('.edit-button');
const deleteBtn = document.querySelector('.delete-button');
let studentsArr = [];
let editMod = null;
const addStudentBtn = document.getElementById('submit-form');

function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(studentsArr));
};

function isLocalStorageEmpty() {
    const data = localStorage.getItem('students');
    return !data || JSON.parse(data).length === 0;
};


// Функція для отримання всіх студентів
function getStudents(source) {
    const localData = localStorage.getItem('students');

    if (localData && JSON.parse(localData).length > 0) {
        studentsArr = JSON.parse(localData);
        renderStudents(studentsArr);
        console.log('Завантажено з localStorage');
    } else {
        fetch(source)
            .then((res) => res.json())
            .then((data) => {
                studentsArr = data.students;
                renderStudents(studentsArr);
                saveToLocalStorage();
                console.log('Збережено дефолтні дані в localStorage');
            })
    }
}

// Функція для відображення студентів у таблиці
function renderStudents(studentsArray) {
    tableBody.innerHTML = ''

    const markUp = studentsArray.map((el) => `
    <tr>
      <td>${el.id}</td>
      <td>${el.name}</td>
      <td>${el.age}</td>
      <td>${el.course}</td>
      <td>${el.skills.join(', ')}</td>
      <td>${el.email}</td>
      <td>${el.isEnrolled ? 'Записаний' : 'Незаписаний'}</td>
      <td class="btn-container">
        <button class="edit-button" onclick="updateStudent(${el.id})">✏️</button>
        <button class="delete-button" onclick="deleteStudent(${el.id})">🗑️</button>
      </td>
    </tr>
  `).join('');

    tableBody.insertAdjacentHTML('beforeend', markUp)
}

const submitForm = document.getElementById('add-student-form');

const checkBox = document.getElementById('isEnrolled');

checkBox.addEventListener('click', () => {
    console.log(checkBox.checked);
})


function addStudent(e) {
    e.preventDefault()

    if (studentsArr.length === 0) {
        alert("Спочатку натисни 'Отримати студентів', щоб завантажити існуючих.");
        return;
    }

    const nameInp = document.getElementById('name').value;
    const ageInp = document.getElementById('age').value;
    const courseInp = document.getElementById('course').value;
    const skillsInp = document.getElementById('skills').value.split(',').map(skill => skill.trim());;
    const emailInp = document.getElementById('email').value;
    const isEnrolled = document.getElementById('isEnrolled').checked;

    let previousStudent;
    if (studentsArr.length > 0) {
        const id = studentsArr.map(s => Number(s.id));
        previousStudent = studentsArr.length > 0
            ? Math.max(...studentsArr.map(s => Number(s.id)))
            : 0;
    }

    const newStudent = {
        id: previousStudent + 1,
        name: nameInp,
        age: ageInp,
        course: courseInp,
        skills: skillsInp,
        email: emailInp,
        isEnrolled: isEnrolled
    }

    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(newStudent)
    };

    fetch('https://jsonplaceholder.typicode.com/posts', options)
        .then(response => response.json())
        .then(() => {
            studentsArr.push(newStudent)
            saveToLocalStorage()
            renderStudents(studentsArr);
            submitForm.reset()
        }
        )
        .catch(error => console.error(error));

    console.log(studentsArr)

}




// Функція для оновлення студента
function updateStudent(id) {
    const student = studentsArr.find(stu => stu.id === id);
    if (!student) return;

    document.getElementById('name').value = student.name;
    document.getElementById('age').value = student.age;
    document.getElementById('course').value = student.course;
    document.getElementById('skills').value = student.skills.join(', ');
    document.getElementById('email').value = student.email;
    document.getElementById('isEnrolled').checked = student.isEnrolled;

    editMod = id;
    addStudentBtn.textContent = 'Оновити студента';
};

// Функція для редагування студента
function editStudent(e) {
    e.preventDefault();

    const updatedStudent = {
        id: editMod,
        name: document.getElementById('name').value,
        age: document.getElementById('age').value,
        course: document.getElementById('course').value,
        skills: document.getElementById('skills').value.split(',').map(skill => skill.trim()),
        email: document.getElementById('email').value,
        isEnrolled: document.getElementById('isEnrolled').checked
    };

    const options = {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedStudent)
    };

    fetch(`https://jsonplaceholder.typicode.com/posts/${editMod}`, options)
        .then(response => response.json())
        .then(() => {
            const index = studentsArr.findIndex(stu => stu.id === editMod);
            studentsArr[index] = updatedStudent;
            saveToLocalStorage()
            renderStudents(studentsArr);
            submitForm.reset();
            editMod = null;
            addStudentBtn.textContent = 'Додати студента';
        });
}

// Функція для видалення студента
function deleteStudent(id) {
    fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
        method: 'DELETE'
    })
        .then(() => {
            studentsArr = studentsArr.filter(student => student.id !== id);
            tableBody.innerHTML = '';
            saveToLocalStorage()
            renderStudents(studentsArr);
        })
};

submitForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (editMod === null) {
        addStudent(e);
    } else {
        editStudent(e)
    }
});


const getStudentsBtn = document.getElementById('get-students-btn');
getStudentsBtn.addEventListener('click', () => {
    if (tableBody.children.length === 0) {
        getStudents(studentsData)
    } else {
        alert('Табличка вже заповнена')
    }
});