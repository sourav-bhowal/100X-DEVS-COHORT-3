use jsonwebtoken::{decode, DecodingKey, Validation};
use poem::{ http::StatusCode, Error, FromRequest, Request, RequestBody};
use crate::routes::users::Claims;

// Middleware to extract the token from the request headers
pub struct Token(pub String);   // Token struct to hold the token value

// Implement FromRequest trait for Token to extract the token from the request
impl <'a> FromRequest<'a> for Token {

    async fn from_request(req: &'a Request, _body: &mut RequestBody) -> Result<Self, Error> {
        
        let token = req.headers().get("Authorization")
            .and_then(|header| header.to_str().ok())
            .and_then(|header_str| header_str.strip_prefix("Bearer "))
            .ok_or_else(|| Error::from_string(
                "Authorization header missing or invalid",
                StatusCode::UNAUTHORIZED,
            ))?;

        // Decode the token to extract user ID
        let token_data = decode::<Claims>(
            token,
            &DecodingKey::from_secret("your_secret_key".as_ref()),
            &Validation::default(),
        ).map_err(|_| Error::from_string(
            "Invalid token",
            StatusCode::UNAUTHORIZED,
        ))?;

        // Return the Token struct with the user ID
        Ok(Token(token_data.claims.sub))
    }
}