package com.ft_chess.ft_trans;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FtTransApplication {

	public static void main(String[] args) {
		SpringApplication.run(FtTransApplication.class, args);
	}

}
