const Authentication = (function() {
    // This stores the current signed-in user
    let user = null;

    // This function gets the signed-in user
    const getUser = function() {
        return user;
    }

    // This function sends a sign-in request to the server
    // * `username`  - The username for the sign-in
    // * `password`  - The password of the user
    // * `onSuccess` - This is a callback function to be called when the
    //                 request is successful in this form `onSuccess()`
    // * `onError`   - This is a callback function to be called when the
    //                 request fails in this form `onError(error)`
    const signin = function(username, password, onSuccess, onError) {

        user = {
            username: username,
            password: password
        };

        fetch('/signin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        })
        .then((response) => response.json())
        .then((json) => {
            if (json.status == "success") {
                user = json.user;
                if (onSuccess)
                    onSuccess();
            }
            else {
                if (onError)
                    onError(json.error);
            }
                
        })
        .catch((error) => {
            console.log(error);
            if (onError)
                onError("Network error.");
        })
    };

    // This function sends a validate request to the server
    // * `onSuccess` - This is a callback function to be called when the
    //                 request is successful in this form `onSuccess()`
    // * `onError`   - This is a callback function to be called when the
    //                 request fails in this form `onError(error)`
    const validate = function(onSuccess, onError) {

        fetch('/validate', { method: 'GET' })
        .then((response) => response.json())
        .then((json) => {
            if (json.status == 'success') {
                user = json.user;
                if (onSuccess)
                    onSuccess();
            }
            else {
                if (onError)
                    onError(json.error);
            }

        })
        .catch((error) => {
            if (onError)
                onError("Network error");
        })
    };

    // This function sends a sign-out request to the server
    // * `onSuccess` - This is a callback function to be called when the
    //                 request is successful in this form `onSuccess()`
    // * `onError`   - This is a callback function to be called when the
    //                 request fails in this form `onError(error)`
    const signout = function(onSuccess, onError) {
        fetch('/signout', { method: 'GET' })
        .then((response) => response.json())
        .then((json) => {
            user = null;
            if (onSuccess)
                onSuccess();
        })
        .catch((error) => {
            if (onError)
                onError('Network error');
        });
    };

    return { getUser, signin, validate, signout };
})();
