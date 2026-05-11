const API_BASE = '/api/courses';

// Fetch all courses and render on homepage
async function fetchCourses() {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('Network response was not ok');
        const courses = await response.json();
        renderCourseGrid(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        document.getElementById('courseGrid').innerHTML = '<p style="color: #ef4444;">Failed to load courses. Please ensure backend is running.</p>';
    }
}

function renderCourseGrid(courses) {
    const grid = document.getElementById('courseGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    courses.forEach(course => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${course.imageUrl}" alt="${course.title}" class="card-img">
            <div class="card-body">
                <div class="card-meta">
                    <span>${course.level}</span>
                    <span>${course.duration}</span>
                </div>
                <h3 class="card-title">${course.title}</h3>
                <p class="card-desc">${course.description}</p>
                <a href="/course.html?id=${course.id}" class="btn btn-primary" style="text-align: center; width: 100%">View Course</a>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Fetch single course details
async function fetchCourseDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');
    
    if (!courseId) {
        window.location.href = '/';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${courseId}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const course = await response.json();
        
        if (!course) {
            document.getElementById('courseDetails').innerHTML = '<p>Course not found.</p>';
            return;
        }
        
        renderCourseDetails(course);
    } catch (error) {
        console.error('Error fetching course:', error);
        document.getElementById('courseDetails').innerHTML = '<p style="color: #ef4444;">Failed to load course details.</p>';
    }
}

function renderCourseDetails(course) {
    const container = document.getElementById('courseDetails');
    if (!container) return;

    // Check if enrolled
    const enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    const isEnrolled = enrolledCourses.some(c => c.id === course.id);

    container.innerHTML = `
        <div class="course-header">
            <img src="${course.imageUrl}" alt="${course.title}" class="course-header-img">
            <div class="course-info">
                <h2>${course.title}</h2>
                <div class="course-stats">
                    <span>📚 ${course.level}</span>
                    <span>⏱️ ${course.duration}</span>
                </div>
                <p style="margin-bottom: 2rem; color: var(--text-secondary); font-size: 1.1rem;">${course.description}</p>
                
                ${isEnrolled 
                    ? `<button class="btn btn-secondary" disabled>Already Enrolled</button>
                       <a href="/dashboard.html" class="btn btn-primary" style="margin-left: 1rem;">Go to Dashboard</a>`
                    : `<button class="btn btn-primary" onclick='enrollCourse(${JSON.stringify(course)})'>Enroll Now</button>`
                }
            </div>
        </div>
        
        <div class="course-curriculum" style="margin-top: 3rem;">
            <h3>Course Curriculum</h3>
            <p style="color: var(--text-secondary); margin-top: 1rem;">Enroll to unlock the lessons and start tracking your progress.</p>
        </div>
    `;
}

// Enroll in a course (LocalStorage)
window.enrollCourse = function(course) {
    let enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    
    // Check if already enrolled
    if (!enrolledCourses.some(c => c.id === course.id)) {
        // Initialize with 0 progress and some mock lessons
        const mockLessons = [
            { id: 1, title: 'Introduction & Setup', completed: false },
            { id: 2, title: 'Core Concepts', completed: false },
            { id: 3, title: 'Advanced Techniques', completed: false },
            { id: 4, title: 'Final Project', completed: false }
        ];
        
        const courseWithProgress = {
            ...course,
            progress: 0,
            lessons: mockLessons
        };
        
        enrolledCourses.push(courseWithProgress);
        localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
        
        // Re-render
        renderCourseDetails(course);
        alert('Successfully enrolled in ' + course.title + '!');
    }
}

// Render Dashboard
window.renderDashboard = function() {
    const container = document.getElementById('dashboardGrid');
    if (!container) return;

    const enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    
    if (enrolledCourses.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 3rem;"><p style="color: var(--text-secondary); font-size: 1.2rem; margin-bottom: 1rem;">You have not enrolled in any courses yet.</p> <a href="/" class="btn btn-primary">Browse Courses</a></div>';
        return;
    }

    container.innerHTML = '';
    enrolledCourses.forEach(course => {
        const completedLessons = course.lessons.filter(l => l.completed).length;
        const totalLessons = course.lessons.length;
        const progressPercent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
        
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${course.imageUrl}" alt="${course.title}" class="card-img" style="height: 140px;">
            <div class="card-body">
                <h3 class="card-title" style="font-size: 1.1rem;">${course.title}</h3>
                <div style="margin-top: auto;">
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary);">
                        <span>Progress</span>
                        <span>${progressPercent}%</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${progressPercent}%"></div>
                    </div>
                    <button class="btn btn-secondary" style="width: 100%; padding: 0.5rem; font-size: 0.9rem;" onclick="viewCourseProgress('${course.id}')">Continue Learning</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// View individual course progress from dashboard
window.viewCourseProgress = function(courseId) {
    const enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    const course = enrolledCourses.find(c => c.id === courseId);
    
    if (!course) return;

    const modal = document.getElementById('progressModal');
    const modalContent = document.getElementById('modalContent');
    
    let lessonsHtml = course.lessons.map((lesson, index) => `
        <li class="lesson-item">
            <input type="checkbox" class="lesson-checkbox" 
                   ${lesson.completed ? 'checked' : ''} 
                   onchange="toggleLesson('${course.id}', ${index}, this.checked)">
            <span>${lesson.title}</span>
        </li>
    `).join('');

    modalContent.innerHTML = `
        <h2 style="margin-bottom: 1.5rem;">${course.title}</h2>
        <ul class="lesson-list">
            ${lessonsHtml}
        </ul>
        <button class="btn btn-primary" style="margin-top: 2rem; width: 100%;" onclick="closeModal()">Close</button>
    `;
    
    modal.style.display = 'block';
}

window.toggleLesson = function(courseId, lessonIndex, isCompleted) {
    let enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    const courseIndex = enrolledCourses.findIndex(c => c.id === courseId);
    
    if (courseIndex !== -1) {
        enrolledCourses[courseIndex].lessons[lessonIndex].completed = isCompleted;
        localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
        // Refresh dashboard to show new progress behind modal
        renderDashboard();
    }
}

window.closeModal = function() {
    document.getElementById('progressModal').style.display = 'none';
}
