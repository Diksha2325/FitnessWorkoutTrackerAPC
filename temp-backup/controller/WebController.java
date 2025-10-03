package com.fitness.tracker.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class WebController {

    @GetMapping("/")
    public String home() {
        return "redirect:/dashboard.html";
    }

    @GetMapping("/login")
    public String login() {
        return "redirect:/login.html";
    }

    @GetMapping("/dashboard")
    public String dashboard() {
        return "redirect:/dashboard.html";
    }

    @GetMapping("/activities")
    public String activities() {
        return "redirect:/activities.html";
    }

    @GetMapping("/calories")
    public String calories() {
        return "redirect:/calories.html";
    }

    @GetMapping("/goals")
    public String goals() {
        return "redirect:/goals.html";
    }

    @GetMapping("/profile")
    public String profile() {
        return "redirect:/profile.html";
    }
}
