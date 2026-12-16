package be.vinci.ipl.cae.demo;

import me.paulschwarz.springdotenv.DotenvPropertySource;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main class of the application.
 */
@SuppressWarnings("PMD.UseUtilityClass")
@SpringBootApplication(scanBasePackages = "be.vinci.ipl.cae.demo")
public class DemoApplication {
  /**
   * Main method of the application.
   *
   * @param args the arguments
   */
  public static void main(String[] args) {
    SpringApplication application = new SpringApplication(DemoApplication.class);
    application.addInitializers(context ->
        DotenvPropertySource.addToEnvironment(context.getEnvironment()));
    application.run(args);
  }
}