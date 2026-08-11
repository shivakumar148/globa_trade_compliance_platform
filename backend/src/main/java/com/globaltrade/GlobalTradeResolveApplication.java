package com.globaltrade;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GlobalTradeResolveApplication {
    public static void main(String[] args) {
        SpringApplication.run(GlobalTradeResolveApplication.class, args);
    }
}
