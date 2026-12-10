import { useEffect, useState } from "react";
import { PasskeyCredentialResponseModel } from "../../types/models";
import { deletePasskeyById, getPasskeyRegisterOptions, getUserPasskeys, verifyAndSavePasskey } from "../../comunication/FetchUser";

function Passkeys() {
	const [errorMessage, setErrorMessage] = useState<string>("");
    const [passkeys, setPasskeys] = useState<PasskeyCredentialResponseModel[]>([]);
	
	function formatDate(value?: string | null) {
		return value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Never";
	}

    async function loadPasskeys() {
		setErrorMessage("")
		try {
			setPasskeys(await getUserPasskeys());
		} catch (error: any) {
			console.error("Could not load passkeys:", error.message);
			setErrorMessage("Your passkeys could not be loaded. Reload the page to try again.");
		}
	}

	useEffect(() => {
        loadPasskeys();
    }, []);
	
	async function createPasskey() {
		setErrorMessage("");
	
		if (!window.PublicKeyCredential || !PublicKeyCredential.parseCreationOptionsFromJSON) {
			setErrorMessage("This browser doesn't support passkeys. Try updating it.");
			return;
		}
	
		try {
			const options = await getPasskeyRegisterOptions();
			const publicKey = PublicKeyCredential.parseCreationOptionsFromJSON(options.publicKey);
			const name = prompt("Name the passkey") || "New Passkey";
	
			const credential = await navigator.credentials.create({ publicKey });
			if (!(credential instanceof PublicKeyCredential)) {
				setErrorMessage("No passkey was returned. Please try again.");
				return;
			}
	
			const encoded = credential.toJSON();
			const success = await verifyAndSavePasskey(name, JSON.stringify(encoded));
	
			if (!success) {
				setErrorMessage("The server rejected the passkey. Please try again.");
				await PublicKeyCredential.signalUnknownCredential?.({
					rpId: publicKey.rp.id ?? location.hostname,
					credentialId: encoded.id,
				});
				return;
			}
			await loadPasskeys();
		} catch (error: any) {
			console.error("Creating the passkey failed:", error);
	
			if (error.name === "NotAllowedError") {
				setErrorMessage("Passkey creation was cancelled or timed out.");
			} else if (error.name === "InvalidStateError") {
				setErrorMessage("A passkey already exists for this account.");
			} else if (error.name === "SecurityError") {
				setErrorMessage("Passkeys aren't configured correctly for this site.");
			} else {
				setErrorMessage("The passkey could not be created. Reload the page to check your list.");
			}
		}
	}

    async function deletePasskey(id: PasskeyCredentialResponseModel["id"]) {
		const target = passkeys.find((p) => p.id === id);
		if (!confirm(`Are you sure you want to delete the Passkey "${target?.label}"?`)) return;

        try {
			const result = await deletePasskeyById(id);
			if (!result) {
				setErrorMessage("Failed to delete Passkey")
			}

			await loadPasskeys();
		} catch (error: any) {
			console.error("Could not delete passkeys:", error.message);
			setErrorMessage("Passkey couldn't be deleted.");
		}
    }

    return (
        <main>
            <header>
                <h1>Your passkeys</h1>
                <p>Sign in with your device or password manager.</p>
                <button type="button" onClick={createPasskey}>Create passkey</button>
				{errorMessage && (
					<p role="alert" style={{ color: "#b3261e",  }}>{errorMessage}</p>
				)}
            </header>

            <section>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Created</th>
                            <th>Last used</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {passkeys.length > 0 ? (
                            passkeys.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.label}</td>
                                    <td>{formatDate(p.createdAt)}</td>
                                    <td>{formatDate(p.lastUsedAt)}</td>
                                    <td>
                                        <button
                                            type="button"
                                            onClick={() => deletePasskey(p.id)}
                                            aria-label={`Delete passkey ${p.label}`}
                                            style={{ margin: 0, background: "#b3261e", borderColor: "#b3261e", color: "#fff" }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5}>No passkeys yet. Create one above.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </section>
			
        </main>
    );
}

export default Passkeys;