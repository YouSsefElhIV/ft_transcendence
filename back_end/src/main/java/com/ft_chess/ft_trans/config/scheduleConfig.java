package com.ft_chess.ft_trans.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;

@Configuration
public class scheduleConfig {
    @Bean
    public TaskScheduler messageBrokerScheduler() {
        ThreadPoolTaskScheduler task = new ThreadPoolTaskScheduler();

        task.setPoolSize(1);
        task.setThreadNamePrefix("ws-heartbeat-");
        task.initialize();


        return task;
    }
}
