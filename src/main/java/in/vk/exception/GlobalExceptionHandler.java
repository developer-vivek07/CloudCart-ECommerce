package in.vk.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(RuntimeException.class)
	public ResponseEntity<Map<String,String>> handleRuntimeException(
			RuntimeException exception
			){
		
		Map<String,String> response = new HashMap<>();
		
		response.put("error",exception.getMessage());
		
		HttpStatus status = exception.getMessage() !=null && exception.getMessage().toLowerCase().contains("not found")
				? HttpStatus.NOT_FOUND:HttpStatus.BAD_REQUEST;
		
		response.put("status",status.toString());
		
		return new ResponseEntity<>(response,status);
	}
}
