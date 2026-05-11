package com.learning.controller;

import com.learning.model.Course;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private List<Course> mockCourses;

    public CourseController() {
        mockCourses = new ArrayList<>();
        mockCourses.add(new Course("1", "Full Stack Web Development", "Learn to build complete web applications using HTML, CSS, JS, and Spring Boot.", "12 Weeks", "Beginner", "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80"));
        mockCourses.add(new Course("2", "Advanced Java Programming", "Master core and advanced Java concepts, including Streams, Concurrency, and JVM tuning.", "8 Weeks", "Intermediate", "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80"));
        mockCourses.add(new Course("3", "UI/UX Design Masterclass", "Design stunning and accessible user interfaces with Figma and modern design principles.", "6 Weeks", "Beginner", "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&q=80"));
        mockCourses.add(new Course("4", "Data Structures & Algorithms", "Ace your coding interviews by mastering fundamental data structures and algorithms.", "10 Weeks", "Advanced", "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=600&q=80"));
    }

    @GetMapping
    public List<Course> getAllCourses() {
        return mockCourses;
    }

    @GetMapping("/{id}")
    public Course getCourseById(@PathVariable String id) {
        Optional<Course> course = mockCourses.stream()
                .filter(c -> c.getId().equals(id))
                .findFirst();
        return course.orElse(null);
    }
}
